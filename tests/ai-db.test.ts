import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { getDb } from "../server/db";
import { knowledgeDocuments, users } from "../drizzle/schema";
import { appRouter } from "../server/routers";
import type { TrpcContext } from "../server/_core/context";
import { eq, inArray } from "drizzle-orm";

let db: Awaited<ReturnType<typeof getDb>>;
let userId: number;
let ctx: TrpcContext;
const knowledgeIds: number[] = [];

beforeAll(async () => {
  db = await getDb();
  if (!db) throw new Error("no db");
  const [u] = await db.insert(users).values({ openId: `test-ai-${Date.now()}`, name: "Test", role: "admin" }).returning();
  userId = u.id;
  ctx = {
    user: { ...u, isBot: false, createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() } as TrpcContext["user"],
    bot: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
});

afterAll(async () => {
  if (db && knowledgeIds.length) await db.delete(knowledgeDocuments).where(inArray(knowledgeDocuments.id, knowledgeIds));
  if (db && userId) await db.delete(users).where(eq(users.id, userId));
});

describe("ai db-backed", () => {
  it("integration.requestAi is idempotent", async () => {
    const caller = appRouter.createCaller(ctx);
    const key = `idem-${Date.now()}`;
    const a = await caller.integration.requestAi({ kind: "answer", payload: { q: "hi" }, idempotencyKey: key });
    const b = await caller.integration.requestAi({ kind: "answer", payload: { q: "hi" }, idempotencyKey: key });
    expect(a.id).toBe(b.id);
  });

  it("knowledge.add stores embedding and search finds it", async () => {
    const caller = appRouter.createCaller(ctx);
    // Unique words per run, so seeded or earlier rows cannot tie with this one.
    const token = `vectorprobe${Date.now()}`;
    const title = `uniquekb-${token}`;
    const added = await caller.knowledge.add({ title, content: `${token} embedding retrieval test content`, verified: true });
    knowledgeIds.push(added.id);
    const res = await caller.knowledge.search({ query: token, limit: 5 });
    expect(res.some((r: { title: string }) => r.title === title)).toBe(true);
    // The NVIDIA embedding call is a network round trip, so allow more time.
  }, 20_000);

  it("knowledge.search fills and saves a missing embedding", async () => {
    // A verified document with no vector, as an older row would look.
    const title = `coldstart-${Date.now()}`;
    const [doc] = await db!
      .insert(knowledgeDocuments)
      .values({ title, content: "cold start backfill content about binary search trees", verified: true, embedding: null, embeddingModel: null })
      .returning();
    knowledgeIds.push(doc.id);

    // Force the local fallback: every outbound embedding call fails.
    const originalFetch = globalThis.fetch;
    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new Error("network disabled in test");
    }));
    try {
      await appRouter.createCaller(ctx).knowledge.search({ query: "binary search tree", limit: 5 });
    } finally {
      vi.stubGlobal("fetch", originalFetch);
    }

    const [row] = await db!.select().from(knowledgeDocuments).where(eq(knowledgeDocuments.id, doc.id));
    expect(Array.isArray(row.embedding)).toBe(true);
    expect((row.embedding as number[]).length).toBeGreaterThan(0);
    // The NVIDIA call fell back, so the stored model must say so.
    expect(row.embeddingModel).toBe("local-hash-v1");
  }, 20_000);
});
