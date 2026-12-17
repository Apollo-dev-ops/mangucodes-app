import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

beforeAll(() => {
  vi.stubEnv("NVIDIA_API_KEY", "test-nvidia-key");
  vi.stubEnv("NVIDIA_API_URL", "https://integrate.api.nvidia.com/v1");
  vi.stubEnv("NVIDIA_MODEL", "nvidia/nemotron-3.5-lightning-30b-a3b");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

type Call = [string, RequestInit];

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

function reply(content: string | null, options: { finish?: string; reasoning?: string; reasoningTokens?: number } = {}) {
  return {
    id: "x",
    created: 1,
    model: "nvidia/nemotron-3.5-lightning-30b-a3b",
    choices: [
      {
        index: 0,
        finish_reason: options.finish ?? "stop",
        message: { role: "assistant", content, reasoning_content: options.reasoning },
      },
    ],
    usage: {
      prompt_tokens: 40,
      completion_tokens: 246,
      total_tokens: 286,
      completion_tokens_details: { reasoning_tokens: options.reasoningTokens ?? 0 },
    },
  };
}

describe("nvidia client", () => {
  it("sends a full generation allowance and separates reasoning tokens", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(reply("A variable is a name for a value.", { reasoning: "hidden thoughts", reasoningTokens: 224 })));
    vi.stubGlobal("fetch", fetchMock);

    const { invokeNvidiaChat } = await import("../server/_core/nvidia");
    const result = await invokeNvidiaChat({ messages: [{ role: "user", content: "hello" }], enableThinking: true });

    const [url, init] = fetchMock.mock.calls[0] as unknown as Call;
    expect(String(url)).toBe("https://integrate.api.nvidia.com/v1/chat/completions");
    expect((init.headers as Record<string, string>).authorization).toBe("Bearer test-nvidia-key");
    const body = JSON.parse(String(init.body));
    expect(body.model).toBe("nvidia/nemotron-3.5-lightning-30b-a3b");
    expect(body.max_tokens).toBe(4096);
    expect(body.chat_template_kwargs.enable_thinking).toBe(true);

    expect(result.content).toBe("A variable is a name for a value.");
    expect(result.reasoning).toBe("hidden thoughts");
    expect(result.usage.reasoningTokens).toBe(224);
    expect(result.truncated).toBe(false);
  });

  it("retries once with a larger allowance when reasoning eats the budget", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(reply(null, { finish: "length", reasoning: "thinking", reasoningTokens: 300 })))
      .mockResolvedValueOnce(jsonResponse(reply("Final answer", { finish: "stop" })));
    vi.stubGlobal("fetch", fetchMock);

    const { invokeNvidiaChat } = await import("../server/_core/nvidia");
    const result = await invokeNvidiaChat({ messages: [{ role: "user", content: "hard question" }], maxTokens: 1024 });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const first = JSON.parse(String((fetchMock.mock.calls[0] as unknown as Call)[1].body));
    const second = JSON.parse(String((fetchMock.mock.calls[1] as unknown as Call)[1].body));
    expect(first.max_tokens).toBe(1024);
    expect(second.max_tokens).toBe(2048);
    expect(result.content).toBe("Final answer");
    expect(result.attempts).toBe(2);
  });

  it("retries without reasoning when reasoning fills the whole ceiling", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(reply(null, { finish: "length", reasoningTokens: 8192 })))
      .mockResolvedValueOnce(jsonResponse(reply("Plain complete answer", { finish: "stop" })));
    vi.stubGlobal("fetch", fetchMock);

    const { invokeNvidiaChat } = await import("../server/_core/nvidia");
    const result = await invokeNvidiaChat({ messages: [{ role: "user", content: "hard" }], maxTokens: 8192 });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const second = JSON.parse(String((fetchMock.mock.calls[1] as unknown as Call)[1].body));
    expect(second.chat_template_kwargs.enable_thinking).toBe(false);
    expect(result.content).toBe("Plain complete answer");
    expect(result.attempts).toBe(2);
  });

  it("skips the slow reasoning escalation at the default allowance", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(reply(null, { finish: "length", reasoningTokens: 4096 })))
      .mockResolvedValueOnce(jsonResponse(reply("Fast complete answer", { finish: "stop" })));
    vi.stubGlobal("fetch", fetchMock);

    const { invokeNvidiaChat } = await import("../server/_core/nvidia");
    const result = await invokeNvidiaChat({ messages: [{ role: "user", content: "hard" }], maxTokens: 4096 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const second = JSON.parse(String((fetchMock.mock.calls[1] as unknown as Call)[1].body));
    expect(second.max_tokens).toBe(8192);
    expect(second.chat_template_kwargs.enable_thinking).toBe(false);
    expect(result.content).toBe("Fast complete answer");
  });

  it("escalates a stub answer that was cut off", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(reply("Recursion is a method of", { finish: "length", reasoningTokens: 505 })))
      .mockResolvedValueOnce(jsonResponse(reply("Recursion is a method where a function calls itself.", { finish: "stop" })));
    vi.stubGlobal("fetch", fetchMock);

    const { invokeNvidiaChat } = await import("../server/_core/nvidia");
    const result = await invokeNvidiaChat({ messages: [{ role: "user", content: "explain" }], maxTokens: 512 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const second = JSON.parse(String((fetchMock.mock.calls[1] as unknown as Call)[1].body));
    expect(second.max_tokens).toBe(1024);
    expect(result.content).toContain("calls itself");
  });

  it("stops retrying when thinking is already disabled and the answer is empty", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(reply(null, { finish: "length", reasoningTokens: 0 })));
    vi.stubGlobal("fetch", fetchMock);

    const { invokeNvidiaChat } = await import("../server/_core/nvidia");
    const result = await invokeNvidiaChat({ messages: [{ role: "user", content: "hello" }], maxTokens: 8192, enableThinking: false });

    expect(result.content).toBe("");
    expect(result.truncated).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("retries a 429 response and then succeeds", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ error: { message: "rate limited" } }, 429, { "retry-after": "0" }))
      .mockResolvedValueOnce(jsonResponse(reply("ok")));
    vi.stubGlobal("fetch", fetchMock);

    const { invokeNvidiaChat } = await import("../server/_core/nvidia");
    const result = await invokeNvidiaChat({ messages: [{ role: "user", content: "hello" }] });
    expect(result.content).toBe("ok");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("throws a safe message after repeated provider failures", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ error: { message: "secret upstream detail" } }, 503));
    vi.stubGlobal("fetch", fetchMock);

    const { invokeNvidiaChat } = await import("../server/_core/nvidia");
    await expect(invokeNvidiaChat({ messages: [{ role: "user", content: "hello" }] })).rejects.toThrow(
      "The AI service is unavailable right now.",
    );
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("extracts text from array-shaped content", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({
        ...reply(null),
        choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: [{ type: "text", text: "part one " }, { type: "text", text: "part two" }] } }],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { invokeNvidiaChat } = await import("../server/_core/nvidia");
    const result = await invokeNvidiaChat({ messages: [{ role: "user", content: "hello" }] });
    expect(result.content).toBe("part one part two");
  });

  it("disables thinking when asked, for short answers", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(reply("quick")));
    vi.stubGlobal("fetch", fetchMock);

    const { invokeNvidiaChat } = await import("../server/_core/nvidia");
    await invokeNvidiaChat({ messages: [{ role: "user", content: "hello" }], enableThinking: false });
    const body = JSON.parse(String((fetchMock.mock.calls[0] as unknown as Call)[1].body));
    expect(body.chat_template_kwargs.enable_thinking).toBe(false);
  });

  it("reports configuration state", async () => {
    const { isNvidiaConfigured } = await import("../server/_core/nvidia");
    expect(isNvidiaConfigured()).toBe(true);
  });
});
