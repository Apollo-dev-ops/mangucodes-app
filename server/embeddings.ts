import { ENV } from "./_core/env";
import { isNvidiaConfigured } from "./_core/nvidia";

/** Model name stored when the local hash embedding is used. */
export const LOCAL_EMBED_MODEL = "local-hash-v1";
/** Model name stored when the NVIDIA NIM embedding call succeeds. */
export const DEFAULT_NVIDIA_EMBED_MODEL = "nvidia/nemotron-3.5-embed-8b";

const LOCAL_DIM = 128;
/** Maximum wait for one NVIDIA embedding call before the local fallback runs. */
const EMBED_TIMEOUT_MS = Number(process.env.NVIDIA_EMBED_TIMEOUT_MS ?? 5_000);

export function nvidiaEmbedModelName(): string {
  return process.env.NVIDIA_EMBED_MODEL ?? DEFAULT_NVIDIA_EMBED_MODEL;
}

export type EmbedResult = {
  embedding: number[];
  /** Which model produced the vector: an NVIDIA model, or `local-hash-v1`. */
  model: string;
};

function hashToken(token: string): number {
  let h = 0;
  for (let i = 0; i < token.length; i++) {
    h = (h * 31 + token.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function hashEmbed(text: string): number[] {
  const vec = new Array(LOCAL_DIM).fill(0);
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1);
  for (const tok of tokens) {
    const h = hashToken(tok);
    const idx = h % LOCAL_DIM;
    vec[idx] += 1;
    const idx2 = (h >>> 7) % LOCAL_DIM;
    vec[idx2] += 0.5;
  }
  const norm = Math.sqrt(vec.reduce((a, b) => a + b * b, 0)) || 1;
  return vec.map((v) => v / norm);
}

async function nvidiaEmbed(text: string, inputType: "query" | "passage"): Promise<number[] | null> {
  if (!isNvidiaConfigured()) return null;
  const url = `${ENV.nvidiaApiUrl.replace(/\/$/, "")}/embeddings`;
  const model = nvidiaEmbedModelName();
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ENV.nvidiaApiKey}`,
      },
      body: JSON.stringify({ input: text, model, input_type: inputType }),
      // Never let one slow provider call block a search.
      signal: AbortSignal.timeout(EMBED_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { data?: { embedding?: number[] }[] };
    const emb = data?.data?.[0]?.embedding;
    if (!Array.isArray(emb) || emb.length === 0) return null;
    return emb;
  } catch {
    return null;
  }
}

/**
 * Embed text and report the model that produced the vector. The model name is
 * `local-hash-v1` whenever the NVIDIA call is unavailable or fails, so stored
 * rows never claim an NVIDIA model for a local fallback vector.
 */
export async function embedWithModel(
  text: string,
  inputType: "query" | "passage" = "passage",
): Promise<EmbedResult> {
  const real = await nvidiaEmbed(text, inputType);
  if (real) return { embedding: real, model: nvidiaEmbedModelName() };
  return { embedding: hashEmbed(text), model: LOCAL_EMBED_MODEL };
}

export async function embedText(text: string, inputType: "query" | "passage" = "passage"): Promise<number[]> {
  return (await embedWithModel(text, inputType)).embedding;
}

export async function embedQuery(text: string): Promise<number[]> {
  return embedText(text, "query");
}

export function cosine(a: number[], b: number[]): number {
  if (!a || !b || a.length !== b.length) return 0;
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return dot;
}

export async function rankByEmbedding(
  query: string,
  docs: { id: number; title: string; content: string; embedding?: number[] | null }[],
  limit: number,
): Promise<typeof docs> {
  const hasReal = docs.some((d) => Array.isArray(d.embedding) && d.embedding.length > LOCAL_DIM);
  let useReal = hasReal && isNvidiaConfigured();

  if (useReal) {
    const q = await nvidiaEmbed(query, "query");
    if (q) {
      const scored = await Promise.all(
        docs.map(async (d) => {
          let emb = Array.isArray(d.embedding) && (d.embedding as number[]).length > LOCAL_DIM ? (d.embedding as number[]) : null;
          if (!emb) emb = await nvidiaEmbed(d.title + " " + d.content, "passage");
          if (!emb) {
            useReal = false;
            return null;
          }
          return { d, score: cosine(q, emb) };
        }),
      );
      if (useReal && scored.every((s) => s !== null)) {
        const valid = scored as { d: (typeof docs)[number]; score: number }[];
        valid.sort((a, b) => b.score - a.score);
        return valid.slice(0, limit).map((s) => s.d);
      }
    }
  }

  // Fallback: hash embeddings for query and docs.
  const qh = hashEmbed(query);
  const scored = docs.map((d) => ({ d, score: cosine(qh, hashEmbed(d.title + " " + d.content)) }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.d);
}
