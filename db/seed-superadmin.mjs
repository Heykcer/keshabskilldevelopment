import crypto from "node:crypto";
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL;
const email = process.env.SUPERADMIN_EMAIL?.toLowerCase().trim();
const password = process.env.SUPERADMIN_PASSWORD;

if (!databaseUrl) {
  console.error("Error: DATABASE_URL environment variable is required.");
  process.exit(1);
}
if (!email || !password || password.length < 8) {
  console.error(
    "Error: SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD (min 8 chars) are required."
  );
  process.exit(1);
}

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(pw, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

const useSsl =
  databaseUrl.includes("neon.tech") || databaseUrl.includes("sslmode=require");

const pool = new pg.Pool({
  connectionString: databaseUrl,
  ssl: useSsl ? { require: true, rejectUnauthorized: false } : undefined,
});

async function seedSuperadmin() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const pwHash = hashPassword(password);
    const accRes = await client.query(
      `INSERT INTO accounts (email, password_hash, status)
       VALUES ($1, $2, 'active')
       ON CONFLICT (email) DO UPDATE
         SET password_hash = EXCLUDED.password_hash,
             status = 'active'
       RETURNING id`,
      [email, pwHash]
    );
    const accountId = accRes.rows[0].id;

    const branchRes = await client.query(
      `SELECT id FROM branches WHERE active = true ORDER BY name ASC LIMIT 1`
    );
    const branchId = branchRes.rows[0]?.id ?? null;

    const grants = [
      { role: "hq_admin", branchId: null },
      { role: "branch_manager", branchId },
      { role: "student", branchId: null },
    ];

    for (const grant of grants) {
      await client.query(
        `DELETE FROM memberships WHERE account_id = $1 AND role = $2`,
        [accountId, grant.role]
      );
      await client.query(
        `INSERT INTO memberships (account_id, branch_id, role, active)
         VALUES ($1, $2, $3, true)`,
        [accountId, grant.branchId, grant.role]
      );
    }

    await client.query("COMMIT");
    console.log(
      `Superadmin seeded for ${email} (hq_admin, branch_manager, student)`
    );
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("Failed to seed superadmin:", err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

void seedSuperadmin();
