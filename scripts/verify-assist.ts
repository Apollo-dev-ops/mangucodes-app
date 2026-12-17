/**
 * Real end-to-end check of practice.assist: database + Judge0 + NVIDIA.
 * Uses the production tRPC router with a real seeded user, so it exercises the
 * same path the mobile and web screens call. No mocks.
 *
 * Run: set -a; . ~/.cache/freebuff-project/secrets.env; set +a; npx tsx scripts/verify-assist.ts
 */
import { and, eq } from "drizzle-orm";
import { getDb } from "../server/db";
import { problems, users } from "../drizzle/schema";
import { appRouter } from "../server/routers";
import type { TrpcContext } from "../server/_core/context";

const WRONG_CODE = `def solve(nums, target):
    # looks for a pair but only checks the first element
    for j in range(1, len(nums)):
        if nums[0] + nums[j] == target:
            return [0, j]
    return []
`;

(async () => {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");

  const [problem] = await db
    .select({ id: problems.id, title: problems.title, slug: problems.slug })
    .from(problems)
    .where(and(eq(problems.platform, "mangucodes"), eq(problems.status, "published")))
    .limit(1);
  if (!problem) throw new Error("No published ManguCodes problem found");

  const [user] = await db.select({ id: users.id, name: users.name }).from(users).limit(1);
  if (!user) throw new Error("No user found");

  const ctx = {
    user: {
      id: user.id,
      openId: `verify-${user.id}`,
      email: null,
      name: user.name ?? "Verify",
      loginMethod: "verify",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} },
    res: {},
  } as unknown as TrpcContext;

  const caller = appRouter.createCaller(ctx);

  for (const mode of ["debug", "hint"] as const) {
    const started = Date.now();
    const result = await caller.practice.assist({
      problemId: problem.id,
      language: "python",
      code: WRONG_CODE,
      mode,
    });
    console.log(
      JSON.stringify({
        mode,
        problem: problem.slug,
        user: user.id,
        wallMs: Date.now() - started,
        fallback: result.fallback,
        evidence: result.evidence,
        contentChars: result.content.length,
        content: result.content.replace(/\s+/g, " ").slice(0, 160),
      }),
    );
  }

  // A wrong submission must store public judge evidence for later coaching.
  const submitted = await caller.practice.submit({
    problemId: problem.id,
    language: "python",
    code: WRONG_CODE,
  });
  console.log(
    JSON.stringify({
      submitVerdict: submitted.result.verdict,
      passed: submitted.result.passed,
      total: submitted.result.total,
      submissionId: submitted.submissionId,
    }),
  );

  const assisted = await caller.practice.assist({
    problemId: problem.id,
    language: "python",
    code: WRONG_CODE,
    mode: "debug",
    submissionId: submitted.submissionId,
  });
  console.log(
    JSON.stringify({
      usedStoredEvidence: Boolean(assisted.evidence),
      evidence: assisted.evidence,
      fallback: assisted.fallback,
      contentChars: assisted.content.length,
    }),
  );

  process.exit(0);
})().catch((error) => {
  console.error("ASSIST VERIFY FAILED:", (error as Error).message);
  process.exit(1);
});
