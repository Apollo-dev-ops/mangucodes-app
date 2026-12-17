/**
 * Real verification for the Nemotron integration.
 *
 * Phase A calls the live NVIDIA API through the production client.
 * Phase B points the same client at a local fake provider to exercise empty,
 * malformed, 5xx and timeout handling without inventing results.
 *
 * Run: set -a; . ~/.cache/freebuff-project/secrets.env; set +a; npx tsx scripts/verify-ai.ts
 */
import http from "node:http";
import { ENV } from "../server/_core/env";
import { invokeNvidiaChat, isNvidiaConfigured } from "../server/_core/nvidia";
import { runAssistant } from "../server/_core/aiClient";
import { generateCodeHelp } from "../server/codeHelp";

type Row = Record<string, unknown>;
const rows: Row[] = [];
const record = (row: Row) => {
  rows.push(row);
  console.log(JSON.stringify(row));
};

const preview = (text: string, size = 120) => text.replace(/\s+/g, " ").slice(0, size);

const only = process.argv[2];

async function liveCase(name: string, run: () => Promise<Row>) {
  if (only && only !== name) return;
  const startedAt = Date.now();
  try {
    const row = await run();
    record({ name, ok: true, wallMs: Date.now() - startedAt, ...row });
  } catch (error) {
    record({ name, ok: false, wallMs: Date.now() - startedAt, error: (error as Error).message });
  }
}

async function phaseLive() {
  if (!isNvidiaConfigured()) throw new Error("NVIDIA_API_KEY missing");
  record({ phase: "live", model: ENV.nvidiaModel, keyPresent: true });

  await liveCase("simple-question", async () => {
    const r = await invokeNvidiaChat({
      messages: [{ role: "user", content: "In one sentence, what is a variable in programming?" }],
      maxTokens: 2048,
      enableThinking: true,
    });
    return {
      status: "200",
      finishReason: r.finishReason,
      contentChars: r.content.length,
      content: preview(r.content),
      promptTokens: r.usage.promptTokens,
      completionTokens: r.usage.completionTokens,
      reasoningTokens: r.usage.reasoningTokens,
      attempts: r.attempts,
      latencyMs: r.latencyMs,
    };
  });

  await liveCase("complex-reasoning", async () => {
    const r = await invokeNvidiaChat({
      messages: [
        {
          role: "user",
          content:
            "A list has n integers. Find the longest subarray with sum at most k. Explain an O(n log n) approach and prove why a sliding window alone is not enough when numbers can be negative.",
        },
      ],
      maxTokens: 4096,
      enableThinking: true,
    });
    return {
      finishReason: r.finishReason,
      contentChars: r.content.length,
      content: preview(r.content),
      completionTokens: r.usage.completionTokens,
      reasoningTokens: r.usage.reasoningTokens,
      attempts: r.attempts,
      latencyMs: r.latencyMs,
    };
  });

  await liveCase("long-response", async () => {
    const r = await invokeNvidiaChat({
      messages: [
        {
          role: "user",
          content:
            "Write a study guide on Python loops for beginners. Include for loops, while loops, break, continue, nested loops, common mistakes, and three short code examples with expected output.",
        },
      ],
      maxTokens: 4096,
      enableThinking: true,
    });
    return {
      finishReason: r.finishReason,
      truncated: r.truncated,
      contentChars: r.content.length,
      completionTokens: r.usage.completionTokens,
      reasoningTokens: r.usage.reasoningTokens,
      attempts: r.attempts,
      latencyMs: r.latencyMs,
    };
  });

  await liveCase("near-limit-escalation", async () => {
    const r = await invokeNvidiaChat({
      messages: [{ role: "user", content: "Explain recursion in two sentences." }],
      maxTokens: 512,
      enableThinking: true,
    });
    return {
      finishReason: r.finishReason,
      contentChars: r.content.length,
      content: preview(r.content),
      completionTokens: r.usage.completionTokens,
      reasoningTokens: r.usage.reasoningTokens,
      attempts: r.attempts,
      escalated: r.attempts > 1,
    };
  });

  await liveCase("code-help-debug-mode", async () => {
    const outcome = await generateCodeHelp({
      mode: "debug",
      language: "python",
      code: "def two_sum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]\n",
      problem: {
        title: "Two Sum",
        topic: "arrays",
        difficulty: "easy",
        statement: "Return the indices of the two numbers that add up to the target.",
        constraints: "n <= 10^4",
        examples: "nums = [2,7,11,15], target = 9 -> [0,1]",
      },
      evidence: {
        verdict: "failed",
        passed: 2,
        total: 5,
        summary: "2/5 hidden tests passed.",
        stderr: "Time Limit Exceeded",
        firstFailure: { index: 4, expected: "…", got: "no output", status: "Time Limit Exceeded" },
      },
    });
    return {
      contentChars: outcome.content.length,
      content: preview(outcome.content),
      completionTokens: outcome.usage.completionTokens,
      reasoningTokens: outcome.usage.reasoningTokens,
      fallbackUsed: outcome.fallbackUsed,
      latencyMs: outcome.latencyMs,
    };
  });
}

function startFakeProvider(handler: (req: http.IncomingMessage, res: http.ServerResponse) => void) {
  const server = http.createServer(handler);
  return new Promise<{ server: http.Server; url: string }>((resolve) => {
    server.listen(4599, "127.0.0.1", () => resolve({ server, url: "http://127.0.0.1:4599/v1" }));
  });
}

async function phaseFaults() {
  let mode: "empty" | "malformed" | "503" | "timeout" = "empty";

  const { server, url } = await startFakeProvider((_req, res) => {
    if (mode === "empty") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(
        JSON.stringify({
          model: "fake",
          choices: [{ finish_reason: "length", message: { role: "assistant", content: null, reasoning_content: "thinking only" } }],
          usage: { prompt_tokens: 10, completion_tokens: 8192, total_tokens: 8202, completion_tokens_details: { reasoning_tokens: 8192 } },
        }),
      );
      return;
    }
    if (mode === "malformed") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end("{ not json");
      return;
    }
    if (mode === "503") {
      res.writeHead(503, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: { message: "upstream down" } }));
      return;
    }
    setTimeout(() => {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ choices: [] }));
    }, 4000);
  });

  const originalUrl = ENV.nvidiaApiUrl;
  const originalTimeout = ENV.nvidiaTimeoutMs;
  ENV.nvidiaApiUrl = url;
  ENV.nvidiaTimeoutMs = 1200;

  try {
    mode = "empty";
    const empty = await runAssistant({ label: "verify:empty", messages: [{ role: "user", content: "hi" }], maxTokens: 8192 });
    record({ phase: "faults", name: "empty-content", ok: true, fallbackUsed: empty.fallbackUsed, content: preview(empty.content), reasoningTokens: empty.usage.reasoningTokens });

    mode = "malformed";
    try {
      await runAssistant({ label: "verify:malformed", messages: [{ role: "user", content: "hi" }], maxTokens: 512 });
      record({ phase: "faults", name: "malformed-json", ok: false, error: "no error thrown" });
    } catch (error) {
      record({ phase: "faults", name: "malformed-json", ok: true, error: (error as Error).message });
    }

    mode = "503";
    const started = Date.now();
    try {
      await runAssistant({ label: "verify:503", messages: [{ role: "user", content: "hi" }], maxTokens: 512 });
      record({ phase: "faults", name: "http-503", ok: false, error: "no error thrown" });
    } catch (error) {
      record({ phase: "faults", name: "http-503", ok: true, error: (error as Error).message, elapsedMs: Date.now() - started });
    }

    mode = "timeout";
    const timeoutStart = Date.now();
    try {
      await runAssistant({ label: "verify:timeout", messages: [{ role: "user", content: "hi" }], maxTokens: 512 });
      record({ phase: "faults", name: "timeout", ok: false, error: "no error thrown" });
    } catch (error) {
      record({ phase: "faults", name: "timeout", ok: true, error: (error as Error).message, elapsedMs: Date.now() - timeoutStart });
    }
  } finally {
    ENV.nvidiaApiUrl = originalUrl;
    ENV.nvidiaTimeoutMs = originalTimeout;
    server.close();
  }
}

(async () => {
  await phaseLive();
  if (!only) await phaseFaults();
  const failed = rows.filter((row) => row.ok === false);
  console.log(JSON.stringify({ summary: { cases: rows.length, failed: failed.length } }));
  process.exit(failed.length ? 1 : 0);
})().catch((error) => {
  console.error("VERIFY FAILED:", (error as Error).message);
  process.exit(1);
});
