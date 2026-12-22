import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

export const admissionsRouter = Router();

admissionsRouter.use(requireAuth);

const admitSchema = z
  .object({
    registrationId: z.string().uuid(),
    batchId: z.string().uuid().optional(),
    awaitingBatch: z.boolean().optional(),
    requestKey: z.string().min(1).max(200),
  })
  .refine((d) => Boolean(d.batchId) || d.awaitingBatch === true, {
    message: "Either batchId or awaitingBatch=true is required",
  });

admissionsRouter.post("/admit", async (req, res) => {
  const parsed = admitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  const { registrationId, batchId, awaitingBatch, requestKey } = parsed.data;
  const actorId = req.user?.id;
  if (!actorId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const existingLogRes = await client.query<{
      id: string;
      enrollment_id: string;
      batch_id: string | null;
      created_at: string;
    }>(
      `SELECT id, enrollment_id, batch_id, created_at
       FROM admission_log
       WHERE request_key = $1
       LIMIT 1`,
      [requestKey]
    );

    if (existingLogRes.rowCount && existingLogRes.rowCount > 0) {
      const existing = existingLogRes.rows[0];
      await client.query("COMMIT");
      res.status(200).json({
        enrollmentId: existing.enrollment_id,
        placementId: null,
        status: existing.batch_id ? "placed" : "awaiting_batch",
        logId: existing.id,
        createdAt: existing.created_at,
        idempotentReplay: true,
      });
      return;
    }

    if (awaitingBatch && !batchId) {
      const regRes = await client.query<{
        id: string;
        branch_id: string;
        course_id: string;
        status: string;
      }>("SELECT id, branch_id, course_id, status FROM registrations WHERE id = $1 FOR UPDATE", [
        registrationId,
      ]);

      if (regRes.rowCount === 0) {
        await client.query("ROLLBACK");
        res.status(404).json({ error: "Registration not found" });
        return;
      }

      const reg = regRes.rows[0];
      const membershipRes = await client.query<{
        role: string;
        branch_id: string | null;
        active: boolean;
      }>(
        `SELECT role, branch_id, active
         FROM memberships
         WHERE account_id = $1 AND active = true`,
        [actorId]
      );

      const hasAuthority = membershipRes.rows.some(
        (m) =>
          m.active &&
          (m.role === "hq_admin" ||
            ((m.role === "branch_manager" || m.role === "counselor") &&
              m.branch_id === reg.branch_id))
      );

      if (!hasAuthority) {
        await client.query("ROLLBACK");
        res.status(403).json({ error: "Forbidden: insufficient branch or role grant" });
        return;
      }

      const enrollmentRes = await client.query<{ id: string }>(
        `INSERT INTO enrollments (registration_id, branch_id, course_id)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [registrationId, reg.branch_id, reg.course_id]
      );
      const enrollmentId = enrollmentRes.rows[0].id;

      const logRes = await client.query<{ id: string; created_at: string }>(
        `INSERT INTO admission_log (actor, request_key, registration_id, batch_id, enrollment_id)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, created_at`,
        [actorId, requestKey, registrationId, null, enrollmentId]
      );

      await client.query("COMMIT");
      res.status(201).json({
        enrollmentId,
        placementId: null,
        status: "awaiting_batch",
        logId: logRes.rows[0].id,
        createdAt: logRes.rows[0].created_at,
      });
      return;
    }

    const batchRes = await client.query<{
      capacity: number;
      active: boolean;
      branch_id: string;
      course_id: string;
    }>(
      "SELECT capacity, active, branch_id, course_id FROM batches WHERE id = $1 FOR UPDATE",
      [batchId]
    );

    if (batchRes.rowCount === 0) {
      await client.query("ROLLBACK");
      res.status(404).json({ error: "Batch not found" });
      return;
    }

    const batch = batchRes.rows[0];
    if (!batch.active) {
      await client.query("ROLLBACK");
      res.status(409).json({ error: "Batch is not active" });
      return;
    }

    const membershipRes = await client.query<{
      role: string;
      branch_id: string | null;
      active: boolean;
    }>(
      `SELECT role, branch_id, active
       FROM memberships
       WHERE account_id = $1 AND active = true`,
      [actorId]
    );

    const hasAuthority = membershipRes.rows.some(
      (m) =>
        m.active &&
        (m.role === "hq_admin" ||
          ((m.role === "branch_manager" || m.role === "counselor") &&
            m.branch_id === batch.branch_id))
    );

    if (!hasAuthority) {
      await client.query("ROLLBACK");
      res.status(403).json({ error: "Forbidden: insufficient branch or role grant" });
      return;
    }

    const countRes = await client.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM placements WHERE batch_id = $1 AND active = true",
      [batchId]
    );
    const activeCount = Number.parseInt(countRes.rows[0]?.count ?? "0", 10);

    if (activeCount >= batch.capacity) {
      await client.query("ROLLBACK");
      res.status(409).json({ error: "Batch is full" });
      return;
    }

    const enrollmentRes = await client.query<{ id: string }>(
      `INSERT INTO enrollments (registration_id, branch_id, course_id)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [registrationId, batch.branch_id, batch.course_id]
    );
    const enrollmentId = enrollmentRes.rows[0].id;

    const placementRes = await client.query<{ id: string }>(
      `INSERT INTO placements (enrollment_id, batch_id, active)
       VALUES ($1, $2, true)
       RETURNING id`,
      [enrollmentId, batchId]
    );
    const placementId = placementRes.rows[0].id;

    const logRes = await client.query<{ id: string; created_at: string }>(
      `INSERT INTO admission_log (actor, request_key, registration_id, batch_id, enrollment_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, created_at`,
      [actorId, requestKey, registrationId, batchId, enrollmentId]
    );

    await client.query("COMMIT");

    res.status(201).json({
      enrollmentId,
      placementId,
      admissionLogId: logRes.rows[0].id,
      createdAt: logRes.rows[0].created_at,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    const pgErr = err as { code?: string; message?: string };
    if (pgErr.code === "23505") {
      res.status(409).json({ error: "Duplicate registration or requestKey" });
      return;
    }
    if (pgErr.code === "23503") {
      res.status(404).json({ error: "Referenced registration or actor not found" });
      return;
    }
    res.status(500).json({ error: "Failed to process admission" });
  } finally {
    client.release();
  }
});
