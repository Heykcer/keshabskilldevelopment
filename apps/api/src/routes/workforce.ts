import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

export const workforceRouter = Router();

workforceRouter.use(requireAuth);

const createEmployeeSchema = z.object({
  email: z.string().email(),
  passwordHash: z.string().min(8).optional(),
  role: z.string().min(2).max(64),
  branchId: z.string().uuid().nullable().optional(),
});

const grantSchema = z.object({
  role: z.string().min(2).max(64),
  branchId: z.string().uuid().nullable().optional(),
  validFrom: z.string().datetime().optional(),
  validUntil: z.string().datetime().nullable().optional(),
});

const suspendSchema = z.object({
  reason: z.string().min(2).max(500).optional(),
});

async function hasWorkforceAdminAccess(accountId: string): Promise<boolean> {
  if (!pool) return false;
  const res = await pool.query(
    `SELECT 1
     FROM memberships
     WHERE account_id = $1
       AND status = 'active'
       AND valid_from <= now()
       AND (valid_until IS NULL OR valid_until > now())
       AND (role IN ('admin', 'hq_admin', 'hq_hr', 'branch_manager'))
     LIMIT 1`,
    [accountId]
  );
  return (res.rowCount ?? 0) > 0;
}

workforceRouter.get("/employees", async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    if (!(await hasWorkforceAdminAccess(actorId))) {
      res.status(403).json({ error: "Workforce access required" });
      return;
    }

    const result = await pool.query(
      `SELECT a.id, a.email, a.status AS account_status, a.created_at,
              m.id AS membership_id, m.role, m.branch_id, m.status AS membership_status,
              m.valid_from, m.valid_until
       FROM accounts a
       JOIN memberships m ON m.account_id = a.id
       WHERE m.role <> 'student'
       ORDER BY a.created_at DESC`
    );

    res.json({ employees: result.rows });
  } catch (err) {
    console.error("List employees error:", err);
    res.status(500).json({ error: "Failed to list employees" });
  }
});

workforceRouter.post("/employees", async (req, res) => {
  const parsed = createEmployeeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  const actorId = req.user?.id;
  if (!actorId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    if (!(await hasWorkforceAdminAccess(actorId))) {
      res.status(403).json({ error: "Workforce access required" });
      return;
    }

    const { email, passwordHash, role, branchId } = parsed.data;
    const accountRes = await pool.query(
      `INSERT INTO accounts (email, password_hash, status)
       VALUES ($1, $2, 'active')
       ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
       RETURNING id, email, status, created_at`,
      [email.toLowerCase(), passwordHash ?? "pending-reset"]
    );
    const account = accountRes.rows[0];

    const membershipRes = await pool.query(
      `INSERT INTO memberships (account_id, role, branch_id, active, status)
       VALUES ($1, $2, $3, true, 'active')
       RETURNING id, account_id, role, branch_id, status, valid_from, valid_until, created_at`,
      [account.id, role, branchId ?? null]
    );

    await pool.query(
      `INSERT INTO audit_events (actor, action, target)
       VALUES ($1, 'workforce.employee_created', $2)`,
      [actorId, account.id]
    );

    res.status(201).json({
      employee: account,
      membership: membershipRes.rows[0],
    });
  } catch (err) {
    console.error("Create employee error:", err);
    res.status(500).json({ error: "Failed to create employee" });
  }
});

workforceRouter.get("/roles", async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    if (!(await hasWorkforceAdminAccess(actorId))) {
      res.status(403).json({ error: "Workforce access required" });
      return;
    }

    const rolesRes = await pool.query(
      `SELECT role, COUNT(*)::int AS active_count
       FROM memberships
       WHERE status = 'active'
       GROUP BY role
       ORDER BY role ASC`
    );

    res.json({ roles: rolesRes.rows });
  } catch (err) {
    console.error("List roles error:", err);
    res.status(500).json({ error: "Failed to list roles" });
  }
});

workforceRouter.post("/employees/:id/grants", async (req, res) => {
  const parsed = grantSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  const actorId = req.user?.id;
  if (!actorId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  const { id } = req.params;
  const { role, branchId, validFrom, validUntil } = parsed.data;

  try {
    if (!(await hasWorkforceAdminAccess(actorId))) {
      res.status(403).json({ error: "Workforce access required" });
      return;
    }

    const grantRes = await pool.query(
      `INSERT INTO memberships (account_id, role, branch_id, active, status, valid_from, valid_until)
       VALUES ($1, $2, $3, true, 'active', COALESCE($4::timestamptz, now()), $5::timestamptz)
       RETURNING id, account_id, role, branch_id, status, valid_from, valid_until, created_at`,
      [id, role, branchId ?? null, validFrom ?? null, validUntil ?? null]
    );

    await pool.query(
      `INSERT INTO audit_events (actor, action, target)
       VALUES ($1, 'workforce.role_granted', $2)`,
      [actorId, `${id}:${role}`]
    );

    res.status(201).json({ grant: grantRes.rows[0] });
  } catch (err) {
    console.error("Grant role error:", err);
    res.status(500).json({ error: "Failed to grant role" });
  }
});

workforceRouter.post("/employees/:id/suspend", async (req, res) => {
  const parsed = suspendSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  const actorId = req.user?.id;
  if (!actorId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  const { id } = req.params;

  try {
    if (!(await hasWorkforceAdminAccess(actorId))) {
      res.status(403).json({ error: "Workforce access required" });
      return;
    }

    const updateRes = await pool.query(
      `UPDATE memberships
       SET active = false, status = 'suspended', valid_until = now()
       WHERE account_id = $1 AND status = 'active'
       RETURNING id, account_id, role, status, valid_until`,
      [id]
    );

    if ((updateRes.rowCount ?? 0) === 0) {
      res.status(404).json({ error: "Active employee membership not found" });
      return;
    }

    await pool.query(
      `INSERT INTO audit_events (actor, action, target)
       VALUES ($1, 'workforce.employee_suspended', $2)`,
      [actorId, id]
    );

    res.json({ suspended: updateRes.rows });
  } catch (err) {
    console.error("Suspend employee error:", err);
    res.status(500).json({ error: "Failed to suspend employee" });
  }
});
