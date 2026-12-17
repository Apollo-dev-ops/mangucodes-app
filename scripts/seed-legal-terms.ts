import "dotenv/config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { eq } from "drizzle-orm";
import { legalDocuments } from "../drizzle/schema";
import { getDb } from "../server/db";

async function main() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_URL is not configured.");

  const body = readFileSync(resolve(process.cwd(), "docs/LEGAL_TERMS_HACKING_BOOKS.md"), "utf8");

  const slug = "terms";
  const version = "2026-12-11-v1";
  const title = "Terms and Conditions — Private Library (Hacking and Security Books)";

  const existing = await db
    .select()
    .from(legalDocuments)
    .where(eq(legalDocuments.slug, slug));

  const sameVersion = existing.find((row) => row.version === version);
  if (sameVersion) {
    await db
      .update(legalDocuments)
      .set({ title, body, status: "published", effectiveAt: new Date() })
      .where(eq(legalDocuments.id, sameVersion.id));
    console.log(`[Legal] Updated published terms v${version} (id=${sameVersion.id}).`);
  } else {
    const [inserted] = await db
      .insert(legalDocuments)
      .values({ slug, version, title, body, status: "published", effectiveAt: new Date() })
      .returning();
    console.log(`[Legal] Inserted published terms v${version} (id=${inserted.id}).`);
  }

  // Retire older published "terms" versions to keep a single current document.
  for (const row of existing) {
    if (row.version !== version && row.status === "published") {
      await db.update(legalDocuments).set({ status: "retired" }).where(eq(legalDocuments.id, row.id));
      console.log(`[Legal] Retired older terms v${row.version} (id=${row.id}).`);
    }
  }

  process.exit(0);
}

main().catch((error) => {
  console.error("[Legal] Failed:", error instanceof Error ? error.message : String(error));
  process.exit(1);
});
