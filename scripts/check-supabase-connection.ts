import { Pool } from "pg";

function classifyError(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  const code =
    error && typeof error === "object" && "code" in error && typeof error.code === "string"
      ? error.code
      : "";
  if (/ENOTFOUND|EAI_AGAIN|could not translate host/i.test(`${code} ${message}`)) return "dns";
  if (/ECONNREFUSED/i.test(`${code} ${message}`)) return "connection-refused";
  if (/ETIMEDOUT|timeout/i.test(`${code} ${message}`)) return "timeout";
  if (/password authentication|SASL|no password supplied/i.test(message)) return "authentication";
  if (/certificate|SSL|TLS/i.test(message)) return "tls";
  if (code) return code;
  return error instanceof Error ? error.name : "unknown";
}

async function main() {
  const connectionString = process.env.SUPABASE_DATABASE_URL;
  if (!connectionString) {
    throw new Error("SUPABASE_DATABASE_URL is not configured in this runtime.");
  }

  let uri: URL;
  try {
    uri = new URL(connectionString);
  } catch {
    console.error("Supabase connection URI is malformed; its value was suppressed.");
    process.exitCode = 1;
    return;
  }

  const protocolOk = uri.protocol === "postgres:" || uri.protocol === "postgresql:";
  const sslMode = uri.searchParams.get("sslmode") ?? "not-set";
  console.log(
    `Supabase URI structure: scheme=${uri.protocol.replace(":", "")}, protocolOk=${protocolOk}, hostPresent=${Boolean(uri.hostname)}, port=${uri.port || "default"}, usernamePresent=${Boolean(uri.username)}, passwordPresent=${Boolean(uri.password)}, databasePathPresent=${uri.pathname.length > 1}, sslmode=${sslMode}.`,
  );
  if (!protocolOk || !uri.hostname || !uri.username || !uri.password || uri.pathname.length <= 1) {
    console.error("Supabase URI is missing a required connection field; its value was suppressed.");
    process.exitCode = 1;
    return;
  }

  const pool = new Pool({
    connectionString,
    max: 1,
    idleTimeoutMillis: 1_000,
    connectionTimeoutMillis: 15_000,
  });

  try {
    const client = await pool.connect();
    try {
      await client.query("SELECT 1");
    } finally {
      client.release();
    }
    console.log("Supabase PostgreSQL connection verified with read-only SELECT 1.");
  } catch (error) {
    console.error(`Supabase connection check failed (category: ${classifyError(error)}). Details were suppressed.`);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

void main().catch(() => {
  console.error("Supabase connection check could not run. Connection details were suppressed.");
  process.exitCode = 1;
});
