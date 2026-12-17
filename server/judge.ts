/**
 * Server-side code judge.
 * Uses the public Judge0 CE instance with a strict timeout and one retry.
 * A submission is always recorded by the caller, even if judging fails.
 */

const JUDGE_URL = process.env.JUDGE0_URL ?? "https://ce.judge0.com";
const LANGUAGE_IDS: Record<string, number> = {
  python: 71,
  javascript: 63,
  typescript: 74,
  c: 50,
  cpp: 54,
  java: 62,
  csharp: 51,
  go: 60,
  ruby: 72,
  php: 68,
  rust: 73,
  kotlin: 78,
  swift: 83,
};

export const SUPPORTED_LANGUAGES = Object.keys(LANGUAGE_IDS);

export type JudgeCase = { index: number; ok: boolean; input: string; expected: string; got: string; status?: string };
export type JudgeResult = {
  verdict: "passed" | "failed" | "no_tests" | "unavailable";
  passed: number;
  total: number;
  score?: number;
  summary: string;
  results: JudgeCase[];
  stdout?: string;
  stderr?: string;
};

const toB64 = (text: string) => Buffer.from(text, "utf8").toString("base64");
const fromB64 = (value?: string | null) => {
  if (!value) return "";
  try {
    return Buffer.from(value, "base64").toString("utf8");
  } catch {
    return "";
  }
};
const norm = (value?: string | null) => String(value ?? "").replace(/\r/g, "").trim();

export function parseTestCases(raw?: string | null): Array<{ input: string; expected: string }> {
  if (!raw || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .map((item) => {
          if (Array.isArray(item)) return { input: String(item[0] ?? ""), expected: String(item[1] ?? "") };
          return {
            input: String(item.input ?? item.stdin ?? ""),
            expected: String(item.expected ?? item.output ?? ""),
          };
        })
        .filter((test) => test.expected !== "");
    }
  } catch {
    // fall through to line parsing
  }
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.includes("|||") ? line.split("|||") : line.split("=>");
      return { input: (parts[0] ?? "").trim(), expected: (parts[1] ?? "").trim() };
    })
    .filter((test) => test.expected !== "");
}

type Judge0Run = {
  stdout: string;
  stderr: string;
  status: string;
  statusId: number;
  time?: string;
};

async function requestRun(languageId: number, code: string, stdin: string): Promise<Judge0Run> {
  const response = await fetch(`${JUDGE_URL}/submissions?base64_encoded=true&wait=true`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      language_id: languageId,
      source_code: toB64(code),
      stdin: toB64(stdin),
    }),
    signal: AbortSignal.timeout(20_000),
  });

  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const message = (data.message as string) ?? (data.error as string) ?? `Judge error ${response.status}`;
    throw new Error(message);
  }

  return {
    stdout: fromB64(data.stdout as string | null),
    stderr: fromB64((data.stderr ?? data.compile_output ?? data.message) as string | null),
    status: ((data.status as { description?: string } | undefined)?.description ?? "Unknown") as string,
    statusId: Number((data.status as { id?: number } | undefined)?.id ?? 0),
    time: data.time as string | undefined,
  };
}

async function runWithRetry(languageId: number, code: string, stdin: string): Promise<Judge0Run> {
  try {
    return await requestRun(languageId, code, stdin);
  } catch (first) {
    try {
      return await requestRun(languageId, code, stdin);
    } catch (second) {
      const message = second instanceof Error ? second.message : first instanceof Error ? first.message : "Judge unavailable";
      throw new Error(message);
    }
  }
}

export async function judgeCode({
  language,
  code,
  testCases,
}: {
  language: string;
  code: string;
  testCases: string | null;
}): Promise<JudgeResult> {
  const languageId = LANGUAGE_IDS[language.toLowerCase()];
  if (!languageId) {
    return {
      verdict: "unavailable",
      passed: 0,
      total: 0,
      summary: `Language "${language}" is not supported by the judge yet. Your submission is saved for mentor review.`,
      results: [],
    };
  }

  const tests = parseTestCases(testCases).slice(0, 5);

  if (tests.length === 0) {
    try {
      const run = await runWithRetry(languageId, code, "");
      if (run.statusId !== 3) {
        return {
          verdict: "failed",
          passed: 0,
          total: 0,
          summary: `Your code did not finish cleanly (${run.status}). ${run.stderr.slice(0, 200)}`.trim(),
          results: [],
          stderr: run.stderr,
        };
      }
      return {
        verdict: "no_tests",
        passed: 0,
        total: 0,
        summary:
          "Your code ran successfully. This problem has no hidden tests yet, so a mentor will review it.",
        results: [],
        stdout: run.stdout,
      };
    } catch {
      return {
        verdict: "unavailable",
        passed: 0,
        total: 0,
        summary: "The judge is unreachable right now. Your submission is saved for mentor review.",
        results: [],
      };
    }
  }

  const results: JudgeCase[] = [];
  for (const [index, test] of tests.entries()) {
    try {
      const run = await runWithRetry(languageId, code, test.input);
      const got = norm(run.stdout);
      const ok = run.statusId === 3 && got === norm(test.expected);
      results.push({
        index: index + 1,
        ok,
        input: test.input,
        expected: test.expected,
        got: got || norm(run.stderr),
        status: run.status,
      });
    } catch {
      results.push({
        index: index + 1,
        ok: false,
        input: test.input,
        expected: test.expected,
        got: "",
        status: "Judge unavailable",
      });
    }
  }

  const passed = results.filter((r) => r.ok).length;
  const failedBecauseUnavailable = results.every((r) => r.status === "Judge unavailable");
  if (failedBecauseUnavailable) {
    return {
      verdict: "unavailable",
      passed,
      total: tests.length,
      summary: "The judge could not be reached. Your submission is saved for mentor review.",
      results,
    };
  }

  const verdict = passed === tests.length ? "passed" : "failed";
  const firstFailure = results.find((r) => !r.ok);
  return {
    verdict,
    passed,
    total: tests.length,
    score: Math.round((passed / tests.length) * 100),
    summary:
      verdict === "passed"
        ? `All ${tests.length} hidden tests passed.`
        : `${passed}/${tests.length} hidden tests passed.${firstFailure ? ` Case ${firstFailure.index} expected "${firstFailure.expected}" but got "${firstFailure.got || "no output"}".` : ""}`,
    results,
  };
}
