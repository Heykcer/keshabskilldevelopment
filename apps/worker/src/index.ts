import pg from "pg";

const POLL_INTERVAL_MS = 5000;

async function processOutbox(pool: pg.Pool): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const res = await client.query<{ id: string; event_type: string; payload: unknown }>(
      `SELECT id, event_type, payload
       FROM outbox_events
       WHERE processed_at IS NULL
       ORDER BY created_at ASC
       LIMIT 10
       FOR UPDATE SKIP LOCKED`
    );

    for (const row of res.rows) {
      // Dispatch heavy/async handlers by event_type (e.g. credential.issue, seat_hold.expire)
      console.log(`[worker] processing ${row.event_type} (${row.id})`);
      await client.query(
        `UPDATE outbox_events SET processed_at = now() WHERE id = $1`,
        [row.id]
      );
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("[worker] outbox poll error:", err);
  } finally {
    client.release();
  }
}

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("[worker] DATABASE_URL is required");
    process.exit(1);
  }

  const pool = new pg.Pool({ connectionString });
  console.log("[worker] started, polling outbox_events...");

  const timer = setInterval(() => {
    void processOutbox(pool);
  }, POLL_INTERVAL_MS);

  const shutdown = async () => {
    clearInterval(timer);
    await pool.end();
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
}

void main();
