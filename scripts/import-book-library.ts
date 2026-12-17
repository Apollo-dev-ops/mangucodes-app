import "dotenv/config";

import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { promisify } from "node:util";
import { execFile } from "node:child_process";

import { eq } from "drizzle-orm";

import { resources, resourceAssets } from "../drizzle/schema";
import { getDb } from "../server/db";
import { storagePut } from "../server/storage";

const execFileAsync = promisify(execFile);
const DEFAULT_ARCHIVE = "/home/ubuntu/upload/PT_books-master.zip";
const RIGHTS_NOTE =
  "User-provided archive; availability authorized by the project owner for this private library. Redistribution rights were not independently verified.";

function normalizeTitle(title: string): string {
  return title
    .replace(/\.pdf$/i, "")
    .replace(/_/g, " ")
    .replace(/[^a-z0-9]+/gi, " ")
    .trim()
    .toLowerCase();
}

function storageSlug(title: string): string {
  return normalizeTitle(title).replace(/\s+/g, "-").slice(0, 100);
}

async function extractArchive(archivePath: string): Promise<{ directory: string; files: string[] }> {
  const directory = await mkdtemp(join(tmpdir(), "mangucodes-books-"));
  try {
    await execFileAsync("unzip", ["-q", archivePath, "-d", directory]);
    const { stdout } = await execFileAsync("find", [directory, "-type", "f", "-iname", "*.pdf"]);
    const files = stdout
      .split("\n")
      .map((file) => file.trim())
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
    return { directory, files };
  } catch (error) {
    await rm(directory, { recursive: true, force: true });
    throw error;
  }
}

async function main() {
  const archivePath = resolve(process.argv[2] ?? DEFAULT_ARCHIVE);
  const db = await getDb();
  if (!db) throw new Error("DATABASE_URL is not configured; cannot import the book library.");

  const bookRows = await db
    .select({ id: resources.id, title: resources.title, category: resources.category })
    .from(resources)
    .where(eq(resources.kind, "book"));
  const booksByTitle = new Map(bookRows.map((book) => [normalizeTitle(book.title), book]));
  const existingAssets = await db
    .select({ id: resourceAssets.id, resourceId: resourceAssets.resourceId, sha256: resourceAssets.sha256, active: resourceAssets.active })
    .from(resourceAssets);
  const assetsByResource = new Map(existingAssets.map((asset) => [asset.resourceId, asset]));

  const extracted = await extractArchive(archivePath);
  let imported = 0;
  let skipped = 0;
  const unmatched: string[] = [];

  try {
    for (const filePath of extracted.files) {
      const title = basename(filePath);
      const book = booksByTitle.get(normalizeTitle(title));
      if (!book) {
        unmatched.push(title);
        continue;
      }

      const data = await readFile(filePath);
      const sha256 = createHash("sha256").update(data).digest("hex");
      const existing = assetsByResource.get(book.id);
      if (existing?.sha256 === sha256 && existing.active) {
        skipped += 1;
        console.log(`[Books] Already attached: ${book.title}`);
        continue;
      }

      const uploaded = await storagePut(`private/library/books/${book.id}-${storageSlug(book.title)}.pdf`, data, "application/pdf");
      if (existing) {
        await db
          .update(resourceAssets)
          .set({ storageKey: uploaded.key, contentType: "application/pdf", byteSize: data.length, sha256, rightsNote: RIGHTS_NOTE, authorizedAt: new Date(), active: true })
          .where(eq(resourceAssets.id, existing.id));
      } else {
        const [inserted] = await db
          .insert(resourceAssets)
          .values({ resourceId: book.id, storageKey: uploaded.key, contentType: "application/pdf", byteSize: data.length, sha256, rightsNote: RIGHTS_NOTE, authorizedAt: new Date(), active: true })
          .returning();
        assetsByResource.set(book.id, { id: inserted.id, resourceId: book.id, sha256, active: true });
      }
      imported += 1;
      console.log(`[Books] Attached ${book.category}: ${book.title}`);
    }
  } finally {
    await rm(extracted.directory, { recursive: true, force: true });
  }

  if (unmatched.length) {
    throw new Error(`Unmatched archive PDFs: ${unmatched.join(", ")}`);
  }

  console.log(`[Books] Import complete: ${imported} uploaded, ${skipped} already current, ${extracted.files.length} PDFs checked.`);
  process.exit(0);
}

main().catch((error) => {
  console.error("[Books] Import failed:", error instanceof Error ? error.message : String(error));
  process.exit(1);
});
