import "dotenv/config";

import axios from "axios";
import { sql } from "drizzle-orm";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { problems } from "../drizzle/schema";
import { getDb } from "../server/db";

const CODEFORCES_ENDPOINT = "https://codeforces.com/api/problemset.problems";
const BATCH_SIZE = 250;
const EXTERNAL_PLACEHOLDER = "External catalog entry. Open the public source link to view the original statement.";

type LeetCodeMetadata = {
  id: string;
  title: string;
  slug: string;
  difficulty: "easy" | "medium" | "hard";
  categories: string[];
};

type CodeforcesProblem = {
  contestId: number;
  index: string;
  name: string;
  rating?: number;
  tags?: string[];
};

type CodeforcesStatistics = {
  contestId: number;
  index: string;
  solvedCount?: number;
};

function safeSlugPart(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

function codeforcesDifficulty(rating?: number): "easy" | "medium" | "hard" | "unknown" {
  if (!rating) return "unknown";
  if (rating <= 1000) return "easy";
  if (rating <= 1800) return "medium";
  return "hard";
}

function valuesOnDuplicate() {
  return {
    title: sql`excluded."title"` as any,
    slug: sql`excluded."slug"` as any,
    topic: sql`excluded."topic"` as any,
    externalUrl: sql`excluded."externalUrl"` as any,
    categories: sql`excluded."categories"` as any,
    sourceRating: sql`excluded."sourceRating"` as any,
    difficulty: sql`excluded."difficulty"` as any,
    statement: sql`excluded."statement"` as any,
    contestId: sql`excluded."contestId"` as any,
    status: sql`excluded."status"` as any,
  };
}

async function importRows(rows: Array<typeof problems.$inferInsert>, label: string) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_URL is not configured; cannot sync external catalogs.");
  let written = 0;
  for (let offset = 0; offset < rows.length; offset += BATCH_SIZE) {
    const batch = rows.slice(offset, offset + BATCH_SIZE);
    await db.insert(problems).values(batch).onConflictDoUpdate({ target: [problems.platform, problems.externalId], set: valuesOnDuplicate() });
    written += batch.length;
    if (written % 1000 === 0 || written === rows.length) {
      console.log(`[Catalog] ${label}: ${written}/${rows.length}`);
    }
  }
}

async function syncCodeforces() {
  console.log("[Catalog] Fetching Codeforces problemset metadata.");
  const { data } = await axios.get<{ status: string; result?: { problems: CodeforcesProblem[]; problemStatistics: CodeforcesStatistics[] }; comment?: string }>(CODEFORCES_ENDPOINT, { timeout: 60_000 });
  if (data.status !== "OK" || !data.result) throw new Error(`Codeforces API error: ${data.comment ?? "unexpected response"}`);
  const stats = new Map(data.result.problemStatistics.map((item) => [`${item.contestId}-${item.index}`, item.solvedCount ?? 0]));
  const rows = data.result.problems
    .filter((item) => Number.isInteger(item.contestId) && item.index && item.name)
    .map((item) => {
      const tags = (item.tags ?? []).filter(Boolean);
      const externalId = `${item.contestId}-${item.index}`;
      const url = `https://codeforces.com/problemset/problem/${item.contestId}/${encodeURIComponent(item.index)}`;
      return {
        title: item.name.slice(0, 160),
        slug: `cf-${item.contestId}-${safeSlugPart(item.index)}`.slice(0, 80),
        topic: (tags[0] ?? "Uncategorized").slice(0, 60),
        platform: "codeforces" as const,
        externalId,
        externalUrl: url,
        categories: JSON.stringify(tags),
        sourceRating: item.rating ?? null,
        difficulty: codeforcesDifficulty(item.rating),
        statement: EXTERNAL_PLACEHOLDER,
        inputSpec: null,
        outputSpec: null,
        constraints: null,
        examples: null,
        hints: null,
        testCases: "[]",
        contestId: item.contestId,
        status: "published" as const,
      };
    });
  await importRows(rows, "Codeforces");
  return rows.length;
}

async function syncLeetCode() {
  const catalogPath = resolve(process.cwd(), "data/leetcode-problems.json");
  const catalog = JSON.parse(await readFile(catalogPath, "utf8")) as LeetCodeMetadata[];
  const rows = catalog.map((item) => {
    const tags = item.categories.filter(Boolean);
    return {
      title: item.title.slice(0, 160),
      slug: `lc-${item.id}-${safeSlugPart(item.slug)}`.slice(0, 80),
      topic: (tags[0] ?? "Uncategorized").slice(0, 60),
      platform: "leetcode" as const,
      externalId: item.id,
      externalUrl: `https://leetcode.com/problems/${encodeURIComponent(item.slug)}/`,
      categories: JSON.stringify(tags),
      sourceRating: null,
      difficulty: item.difficulty,
      statement: EXTERNAL_PLACEHOLDER,
      inputSpec: null,
      outputSpec: null,
      constraints: null,
      examples: null,
      hints: null,
      testCases: "[]",
      contestId: null,
      status: "published" as const,
    };
  });
  await importRows(rows, "LeetCode");
  return rows.length;
}

async function main() {
  const codeforces = await syncCodeforces();
  const leetcode = await syncLeetCode();
  console.log(`[Catalog] Sync complete: ${codeforces} Codeforces and ${leetcode} LeetCode metadata rows processed.`);
  process.exit(0);
}

main().catch((error) => {
  console.error("[Catalog] Sync failed:", error instanceof Error ? error.message : String(error));
  process.exit(1);
});
