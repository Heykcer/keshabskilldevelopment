import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

export const academicsRouter = Router();

academicsRouter.use(requireAuth);

const createVersionSchema = z.object({
  edition: z.number().int().min(1),
  publishNow: z.boolean().optional().default(false),
});

const createExamSchema = z.object({
  editionId: z.string().uuid(),
  maximum: z.number().positive(),
});

const resultsQuerySchema = z.object({
  examId: z.string().uuid().optional(),
  enrollmentId: z.string().uuid().optional(),
});

const transferSchema = z.object({
  enrollmentId: z.string().uuid(),
  targetBatchId: z.string().uuid(),
  reason: z.string().min(2).max(500).optional(),
});

async function hasAcademicAccess(accountId: string): Promise<boolean> {
  if (!pool) return false;
  const res = await pool.query(
    `SELECT 1
     FROM memberships
     WHERE account_id = $1
       AND status = 'active'
       AND valid_from <= now()
       AND (valid_until IS NULL OR valid_until > now())
       AND (role IN ('admin', 'hq_admin', 'hq_academics', 'instructor', 'branch_manager'))
     LIMIT 1`,
    [accountId]
  );
  return (res.rowCount ?? 0) > 0;
}

academicsRouter.post("/courses/:id/versions", async (req, res) => {
  const parsed = createVersionSchema.safeParse(req.body);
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

  const { id: courseId } = req.params;
  const { edition, publishNow } = parsed.data;

  try {
    if (!(await hasAcademicAccess(actorId))) {
      res.status(403).json({ error: "Academic access required" });
      return;
    }

    const versionRes = await pool.query(
      `INSERT INTO curriculum_versions (course, edition, published_at)
       VALUES ($1, $2, CASE WHEN $3 THEN now() ELSE NULL END)
       RETURNING id, course, edition, published_at, created_at`,
      [courseId, edition, publishNow]
    );

    await pool.query(
      `INSERT INTO audit_events (actor, action, target)
       VALUES ($1, 'academics.version_created', $2)`,
      [actorId, versionRes.rows[0].id]
    );

    res.status(201).json({ version: versionRes.rows[0] });
  } catch (err) {
    console.error("Create curriculum version error:", err);
    res.status(500).json({ error: "Failed to create curriculum version" });
  }
});

academicsRouter.post("/exams", async (req, res) => {
  const parsed = createExamSchema.safeParse(req.body);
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

  const { editionId, maximum } = parsed.data;

  try {
    if (!(await hasAcademicAccess(actorId))) {
      res.status(403).json({ error: "Academic access required" });
      return;
    }

    const examRes = await pool.query(
      `INSERT INTO exams (edition, maximum)
       VALUES ($1, $2)
       RETURNING id, edition, maximum, created_at`,
      [editionId, maximum]
    );

    await pool.query(
      `INSERT INTO audit_events (actor, action, target)
       VALUES ($1, 'academics.exam_created', $2)`,
      [actorId, examRes.rows[0].id]
    );

    res.status(201).json({ exam: examRes.rows[0] });
  } catch (err) {
    console.error("Create exam error:", err);
    res.status(500).json({ error: "Failed to create exam" });
  }
});

academicsRouter.get("/results", async (req, res) => {
  const parsed = resultsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query", details: parsed.error.flatten() });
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

  const { examId, enrollmentId } = parsed.data;

  try {
    if (!(await hasAcademicAccess(actorId))) {
      res.status(403).json({ error: "Academic access required" });
      return;
    }

    const resultsRes = await pool.query(
      `SELECT id, exam, enrollment, attempt_no, status, created_at
       FROM exam_attempts
       WHERE ($1::uuid IS NULL OR exam = $1)
         AND ($2::uuid IS NULL OR enrollment = $2)
       ORDER BY created_at DESC`,
      [examId ?? null, enrollmentId ?? null]
    );

    res.json({ results: resultsRes.rows });
  } catch (err) {
    console.error("List exam results error:", err);
    res.status(500).json({ error: "Failed to load exam results" });
  }
});

academicsRouter.post("/results/:id/publish", async (req, res) => {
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
    if (!(await hasAcademicAccess(actorId))) {
      res.status(403).json({ error: "Academic access required" });
      return;
    }

    const publishRes = await pool.query(
      `UPDATE exam_attempts
       SET status = 'published'
       WHERE id = $1
       RETURNING id, exam, enrollment, attempt_no, status, created_at`,
      [id]
    );

    if ((publishRes.rowCount ?? 0) === 0) {
      res.status(404).json({ error: "Exam result not found" });
      return;
    }

    await pool.query(
      `INSERT INTO audit_events (actor, action, target)
       VALUES ($1, 'academics.result_published', $2)`,
      [actorId, id]
    );

    res.json({ result: publishRes.rows[0] });
  } catch (err) {
    console.error("Publish exam result error:", err);
    res.status(500).json({ error: "Failed to publish exam result" });
  }
});

academicsRouter.post("/transfers", async (req, res) => {
  const parsed = transferSchema.safeParse(req.body);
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

  const { enrollmentId, targetBatchId, reason } = parsed.data;

  try {
    if (!(await hasAcademicAccess(actorId))) {
      res.status(403).json({ error: "Academic access required" });
      return;
    }

    const placementRes = await pool.query(
      `INSERT INTO placements (enrollment, batch, status)
       VALUES ($1, $2, 'active')
       RETURNING id, enrollment, batch, status, created_at`,
      [enrollmentId, targetBatchId]
    );

    await pool.query(
      `INSERT INTO audit_events (actor, action, target)
       VALUES ($1, 'academics.student_transferred', $2)`,
      [actorId, `${enrollmentId}->${targetBatchId}${reason ? `:${reason}` : ""}`]
    );

    res.status(201).json({ placement: placementRes.rows[0] });
  } catch (err) {
    console.error("Transfer student error:", err);
    res.status(500).json({ error: "Failed to transfer student" });
  }
});
