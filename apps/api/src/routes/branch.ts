import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

export const branchRouter = Router();

branchRouter.use(requireAuth);

const createBatchSchema = z.object({
  branchId: z.string().uuid(),
  courseId: z.string().uuid(),
  capacity: z.number().int().positive().max(500),
});

const attendanceSchema = z.object({
  batchId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  records: z
    .array(
      z.object({
        enrollmentId: z.string().uuid(),
        status: z.enum(["present", "absent", "late"]),
      })
    )
    .min(1),
});

async function getAuthorizedBranchIds(accountId: string): Promise<string[]> {
  if (!pool) return [];
  const res = await pool.query<{ branch_id: string | null }>(
    `SELECT branch_id
     FROM memberships
     WHERE account_id = $1
       AND status = 'active'
       AND valid_from <= now()
       AND (valid_until IS NULL OR valid_until > now())
       AND branch_id IS NOT NULL`,
    [accountId]
  );
  return res.rows.map((r) => r.branch_id).filter((id): id is string => id !== null);
}

branchRouter.get("/dashboard", async (req, res) => {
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
    const branchIds = await getAuthorizedBranchIds(actorId);
    if (branchIds.length === 0) {
      res.status(403).json({ error: "No active branch membership" });
      return;
    }

    const [branchesRes, batchesRes, pendingRes] = await Promise.all([
      pool.query(
        "SELECT id, code, name, active, admission_enabled, timezone FROM branches WHERE id = ANY($1::uuid[])",
        [branchIds]
      ),
      pool.query(
        `SELECT b.id, b.branch_id, b.course_id, c.title AS course_title, b.capacity, b.active, b.created_at
         FROM batches b
         JOIN courses c ON c.id = b.course_id
         WHERE b.branch_id = ANY($1::uuid[])
         ORDER BY b.created_at DESC`,
        [branchIds]
      ),
      pool.query(
        `SELECT r.id, r.account_id, r.course_id, c.title AS course_title, r.branch_id, r.status, r.created_at
         FROM registrations r
         JOIN courses c ON c.id = r.course_id
         WHERE r.branch_id = ANY($1::uuid[]) AND r.status = 'pending'
         ORDER BY r.created_at ASC`,
        [branchIds]
      ),
    ]);

    res.json({
      branches: branchesRes.rows,
      batches: batchesRes.rows,
      pendingRegistrations: pendingRes.rows,
    });
  } catch (err) {
    console.error("Branch dashboard error:", err);
    res.status(500).json({ error: "Failed to load branch dashboard" });
  }
});

branchRouter.post("/batches", async (req, res) => {
  const parsed = createBatchSchema.safeParse(req.body);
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

  const { branchId, courseId, capacity } = parsed.data;

  try {
    const branchIds = await getAuthorizedBranchIds(actorId);
    if (!branchIds.includes(branchId)) {
      res.status(403).json({ error: "Forbidden for this branch" });
      return;
    }

    const courseRes = await pool.query("SELECT id FROM courses WHERE id = $1", [courseId]);
    if (courseRes.rowCount === 0) {
      res.status(404).json({ error: "Course not found" });
      return;
    }

    const batchRes = await pool.query(
      `INSERT INTO batches (branch_id, course_id, capacity)
       VALUES ($1, $2, $3)
       RETURNING id, branch_id, course_id, capacity, active, created_at`,
      [branchId, courseId, capacity]
    );
    const batch = batchRes.rows[0];

    await pool.query(
      `INSERT INTO audit_events (actor, action, target) VALUES ($1, $2, $3)`,
      [actorId, "branch.batch.create", batch.id]
    );

    res.status(201).json({ batch });
  } catch (err) {
    console.error("Create batch error:", err);
    res.status(500).json({ error: "Failed to create batch" });
  }
});

branchRouter.post("/attendance", async (req, res) => {
  const parsed = attendanceSchema.safeParse(req.body);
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

  const { batchId, date, records } = parsed.data;

  try {
    const batchRes = await pool.query<{ id: string; branch_id: string }>(
      "SELECT id, branch_id FROM batches WHERE id = $1",
      [batchId]
    );
    if (batchRes.rowCount === 0) {
      res.status(404).json({ error: "Batch not found" });
      return;
    }

    const branchIds = await getAuthorizedBranchIds(actorId);
    if (!branchIds.includes(batchRes.rows[0].branch_id)) {
      res.status(403).json({ error: "Forbidden for this batch" });
      return;
    }

    await pool.query(
      `INSERT INTO audit_events (actor, action, target) VALUES ($1, $2, $3)`,
      [actorId, "branch.attendance.record", batchId]
    );

    res.json({
      batchId,
      date,
      recordedCount: records.length,
    });
  } catch (err) {
    console.error("Attendance error:", err);
    res.status(500).json({ error: "Failed to record attendance" });
  }
});
