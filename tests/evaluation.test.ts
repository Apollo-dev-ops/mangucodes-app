import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getDb } from "../server/db";
import { users } from "../drizzle/schema";
import { appRouter } from "../server/routers";
import type { TrpcContext } from "../server/_core/context";
import { eq } from "drizzle-orm";

let db: Awaited<ReturnType<typeof getDb>>;
let userId: number;
let ctx: TrpcContext;

beforeAll(async () => {
  db = await getDb();
  if (!db) throw new Error("no db");
  const [u] = await db.insert(users).values({ openId: `test-eval-${Date.now()}`, name: "Eval", role: "admin" }).returning();
  userId = u.id;
  ctx = {
    user: { ...u, isBot: false, createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() } as TrpcContext["user"],
    bot: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
});

afterAll(async () => {
  if (db && userId) await db.delete(users).where(eq(users.id, userId));
});

describe("evaluation runner", () => {
  it("runs a suite and stores a result", async () => {
    const caller = appRouter.createCaller(ctx);
    const r = await caller.evaluation.run({ suite: "basic" });
    expect(typeof r.id).toBe("number");
    expect(r.configured).toBe(true);
    expect(r.total).toBe(2);
    const list = await caller.evaluation.list();
    expect(list.length).toBeGreaterThan(0);
  }, 120000);
});
