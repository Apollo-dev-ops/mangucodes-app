# AI Infrastructure Audit and Status

Last updated: 2026-12-13. This file describes the code as it is now.

## Existing components

- Nemotron client: `server/_core/nvidia.ts` calls NVIDIA NIM chat/completions at `ENV.nvidiaApiUrl` with model `ENV.nvidiaModel` (default `nvidia/nemotron-3.5-lightning-30b-a3b`).
- AI wrapper: `server/_core/aiClient.ts` `runAssistant` drops reasoning, applies fallback, redacts secrets.
- Guards: `server/_core/aiGuard.ts` rate limits, token budgets, injection patterns, sanitizers.
- Security gateway: `server/aiSecurity.ts` secret scanning/redaction, injection detection, policy classification, tool allowlist, output inspection, untrusted wrapping.
- Freebuff bots: `server/bots.ts` identity/tokens/scopes/audit/rate limits/event queue/Freebuff AI spam classifier.
- Bot auth: `server/_core/context.ts` Bearer `bot_` tokens; `botProcedure`, `actorProcedure` in `server/_core/trpc.ts`.
- Commons: messages, conversations, channels, communities, moderation reports/actions.
- Practice judge: `server/judge.ts` uses external Judge0 CE.

## Retrieval and embeddings

- `server/embeddings.ts`:
  - `embedWithModel(text, inputType)` returns `{ embedding, model }`. The model is the NVIDIA model name when the NIM call succeeds, and `local-hash-v1` when NVIDIA is not configured or the call fails.
  - `embedText` / `embedQuery` return only the vector (kept for compatibility).
  - `hashEmbed` is the local 128-dimension fallback.
  - `cosine` and `rankByEmbedding` rank documents in application code.
- NVIDIA model: `nvidia/nemotron-3.5-embed-8b` by default; override with `NVIDIA_EMBED_MODEL`. Calls `POST {NVIDIA_API_URL}/embeddings` with `input_type` of `query` or `passage`. The model has 4096 dimensions.
- Storage: vectors live in `knowledge_documents.embedding` as `jsonb`, with the producing model in `embeddingModel` (varchar 80). pgvector is not used, so ranking is done in app code over at most 200 verified rows.
- `knowledge.add` embeds and stores the vector and its model name.
- `knowledge.search`:
  1. Reads up to 200 verified documents.
  2. Backfills every row that has no usable vector: computes the embedding, saves it, and saves the model name that actually produced it.
  3. Ranks the rows with `rankByEmbedding` and returns the top `limit`.
- A stored local fallback vector is therefore always labelled `local-hash-v1`, never an NVIDIA model name.

## Database tables

Existing: users, profiles, authSessions, practiceSubmissions (judgeResult), commons*, bots*, bot_*.

AI tables, created in `drizzle/schema.ts` and applied to the database with `drizzle-kit push`:
ai_feedback, knowledge_documents, ai_security_incidents, integration_events, tool_audit_log, model_versions, eval_runs, sandbox_executions.

## Integration points

- `integration` tRPC router: requestAi, aiAction, listPending (idempotent events).
- `aiFeedback` router: submit, list (admin).
- `knowledge` router: add, search, list (admin).
- `aiSecurity` router: listIncidents, recordIncident (admin).
- `modelVersions` router: list, register (admin).
- `evaluation` router: run, list (admin).

## Evaluation

- `server/evaluation.ts` holds the built-in suite and the runner. `evaluation.run` calls `runEvaluationSuite`, stores the result in `eval_runs`, and returns the metrics. `evaluation.list` reads past runs.
- When NVIDIA is not configured the suite reports `configured: false` instead of inventing scores.

## Tests

- `tests/ai-db.test.ts` (real database, no mocks except a blocked network call):
  - integration request idempotency.
  - `knowledge.add` stores a vector and `knowledge.search` finds the document.
  - `knowledge.search` fills and saves a missing vector on a verified row, and stores `local-hash-v1` when the NVIDIA call falls back.
- `tests/evaluation.test.ts` (real database): evaluation run stores a row.
- The rest of the suite is unit tests. Run with `npx vitest run`.

## Security

- Input: detectInjection + classifyPolicy in runAssistant; blocked requests throw AiFailure("blocked").
- Output: sanitizeOutput in aiClient; aiSecurity.inspectOutput available.
- Secrets: scanSecrets/redactSecrets. Knowledge content is redacted before storage.
- Tools: TOOL_ALLOWLIST; isToolAllowed.
- Untrusted content: wrapUntrusted.

## Learning pipeline status

- Feedback collection: implemented (aiFeedback.submit).
- Knowledge store: implemented (knowledge.add / knowledge.search), with embeddings.
- Privacy filtering: redaction on submit/add.
- Quality/verification: verified flag; only admins can set it.
- Fine-tuning: not implemented. It stays a separate controlled process.

## Practice sandbox status

- Uses external Judge0 CE. No local sandbox. Isolation depends on the provider. Local static analysis is not implemented.

## Admin dashboard

- No dedicated UI yet. The admin tRPC endpoints exist, but no screen calls them.

## Known limitations

- No real-time AI to Freebuff action execution. Events are queued and processed manually.
- Retrieval is jsonb plus app-side cosine, not pgvector. Large knowledge bases need pgvector or a dedicated index.
- Prompt injection detection is pattern-based.
- Sandbox relies on the external provider.
- No fine-tuning pipeline.
- Injection in uploaded or scraped content is only wrapped as untrusted, not verified.

## Configuration

- `NVIDIA_API_KEY`: required for real embeddings and Nemotron calls.
- `NVIDIA_EMBED_MODEL`: optional; default `nvidia/nemotron-3.5-embed-8b`.
- `DATABASE_URL` or `SUPABASE_DATABASE_URL`: required for the database tests.
- `FREEBUFF_AI_URL` and `FREEBUFF_AI_KEY`: use Freebuff for bot AI. Freebuff AI is separate from NVIDIA.
