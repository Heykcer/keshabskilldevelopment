import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

export const pool = connectionString
  ? new Pool({ connectionString })
  : null;

export async function checkDatabase(): Promise<{ ok: boolean; error?: string }> {
  if (!pool) {
    return { ok: false, error: "DATABASE_URL is not configured" };
  }
  try {
    await pool.query("SELECT 1");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unknown database error",
    };
  }
}
