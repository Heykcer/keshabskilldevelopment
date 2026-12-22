import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

export const studentRouter = Router();

studentRouter.use(requireAuth);

const applySchema = z.object({
  courseId: z.string().uuid(),
  branchId: z.string().uuid(),
});

studentRouter.get("/dashboard", async (req, res) => {
  const accountId = req.user?.id;
  if (!accountId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    const [registrationsRes, enrollmentsRes] = await Promise.all([
      pool.query(
        `SELECT r.id, r.course_id, c.title AS course_title, r.branch_id, b.name AS branch_name, r.status, r.created_at
         FROM registrations r
         JOIN courses c ON c.id = r.course_id
         JOIN branches b ON b.id = r.branch_id
         WHERE r.account_id = $1
         ORDER BY r.created_at DESC`,
        [accountId]
      ),
      pool.query(
        `SELECT e.id, e.registration_id, e.course_id, c.title AS course_title, e.branch_id, b.name AS branch_name,
                p.batch_id, e.created_at
         FROM enrollments e
         JOIN registrations r ON r.id = e.registration_id
         JOIN courses c ON c.id = e.course_id
         JOIN branches b ON b.id = e.branch_id
         LEFT JOIN placements p ON p.enrollment_id = e.id AND p.active = true
         WHERE r.account_id = $1
         ORDER BY e.created_at DESC`,
        [accountId]
      ),
    ]);

    res.json({
      studentId: accountId,
      registrations: registrationsRes.rows,
      enrollments: enrollmentsRes.rows,
    });
  } catch (err) {
    console.error("Student dashboard error:", err);
    res.status(500).json({ error: "Failed to load student dashboard" });
  }
});

studentRouter.post("/apply", async (req, res) => {
  const parsed = applySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  const accountId = req.user?.id;
  if (!accountId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  const { courseId, branchId } = parsed.data;

  try {
    const [courseRes, branchRes] = await Promise.all([
      pool.query("SELECT id FROM courses WHERE id = $1", [courseId]),
      pool.query("SELECT id, active FROM branches WHERE id = $1", [branchId]),
    ]);

    if (courseRes.rowCount === 0) {
      res.status(404).json({ error: "Course not found" });
      return;
    }

    if (branchRes.rowCount === 0 || !branchRes.rows[0].active) {
      res.status(404).json({ error: "Active branch not found" });
      return;
    }

    const insertRes = await pool.query(
      `INSERT INTO registrations (account_id, course_id, branch_id, status)
       VALUES ($1, $2, $3, 'pending')
       RETURNING id, account_id, course_id, branch_id, status, created_at`,
      [accountId, courseId, branchId]
    );

    res.status(201).json({ registration: insertRes.rows[0] });
  } catch (err) {
    console.error("Student apply error:", err);
    res.status(500).json({ error: "Failed to submit application" });
  }
});

const registrationIdSchema = z.string().uuid();

studentRouter.post("/me/registrations/:id/withdraw", async (req, res) => {
  const accountId = req.user?.id;
  if (!accountId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsedId = registrationIdSchema.safeParse(req.params.id);
  if (!parsedId.success) {
    res.status(400).json({ error: "Invalid registration id" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    const updateRes = await pool.query(
      `UPDATE registrations
       SET status = 'withdrawn'
       WHERE id = $1
         AND account_id = $2
         AND status IN ('pending', 'waitlisted', 'approved')
       RETURNING id, account_id, course_id, branch_id, status, created_at`,
      [parsedId.data, accountId]
    );

    if ((updateRes.rowCount ?? 0) > 0) {
      res.json({ registration: updateRes.rows[0] });
      return;
    }

    const existingRes = await pool.query<{ status: string }>(
      `SELECT status FROM registrations WHERE id = $1 AND account_id = $2`,
      [parsedId.data, accountId]
    );

    if (existingRes.rowCount === 0) {
      res.status(404).json({ error: "Registration not found" });
      return;
    }

    res.status(409).json({
      error: "Registration cannot be withdrawn in its current status",
      status: existingRes.rows[0].status,
    });
  } catch (err) {
    console.error("Student withdraw error:", err);
    res.status(500).json({ error: "Failed to withdraw registration" });
  }
});

studentRouter.get("/me/schedule", async (req, res) => {
  const accountId = req.user?.id;
  if (!accountId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    const scheduleRes = await pool.query(
      `SELECT p.id AS placement_id, p.batch_id, p.enrollment_id,
              e.course_id, c.title AS course_title,
              e.branch_id, b.name AS branch_name,
              p.created_at
       FROM placements p
       JOIN enrollments e ON e.id = p.enrollment_id
       JOIN registrations r ON r.id = e.registration_id
       JOIN courses c ON c.id = e.course_id
       JOIN branches b ON b.id = e.branch_id
       WHERE r.account_id = $1 AND p.active = true
       ORDER BY p.created_at DESC`,
      [accountId]
    );

    res.json({ schedule: scheduleRes.rows });
  } catch (err) {
    console.error("Student schedule error:", err);
    res.status(500).json({ error: "Failed to load student schedule" });
  }
});

studentRouter.get("/me/results", async (req, res) => {
  const accountId = req.user?.id;
  if (!accountId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    const resultsRes = await pool.query(
      `SELECT ea.id, ea.exam, ea.enrollment, ea.attempt_no, ea.status, ea.created_at,
              ex.maximum, cv.course AS course_id, c.title AS course_title
       FROM exam_attempts ea
       JOIN exams ex ON ex.id = ea.exam
       JOIN curriculum_versions cv ON cv.id = ex.edition
       JOIN enrollments e ON e.id = ea.enrollment
       JOIN registrations r ON r.id = e.registration_id
       JOIN courses c ON c.id = e.course_id
       WHERE r.account_id = $1
         AND ea.status = 'published'
       ORDER BY ea.created_at DESC`,
      [accountId]
    );

    res.json({ results: resultsRes.rows });
  } catch (err) {
    console.error("Student results error:", err);
    res.status(500).json({ error: "Failed to load student results" });
  }
});

studentRouter.get("/me/certificates", async (req, res) => {
  const accountId = req.user?.id;
  if (!accountId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    const certificatesRes = await pool.query(
      `SELECT cert.id, cert.enrollment, cert.award_type, cert.verification_code,
              cert.status, cert.object_key, cert.digest, cert.issued_at,
              e.course_id, c.title AS course_title
       FROM certificates cert
       JOIN enrollments e ON e.id = cert.enrollment
       JOIN registrations r ON r.id = e.registration_id
       JOIN courses c ON c.id = e.course_id
       WHERE r.account_id = $1
       ORDER BY cert.issued_at DESC`,
      [accountId]
    );

    res.json({ certificates: certificatesRes.rows });
  } catch (err) {
    console.error("Student certificates error:", err);
    res.status(500).json({ error: "Failed to load student certificates" });
  }
});

studentRouter.get("/me/attendance", async (req, res) => {
  const accountId = req.user?.id;
  if (!accountId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    const attendanceRes = await pool.query(
      `SELECT a.session, a.placement, a.status, a.recorded_at,
              cs.slot, cs.status AS session_status,
              p.batch_id, e.id AS enrollment_id, e.course_id
       FROM attendance a
       JOIN class_sessions cs ON cs.id = a.session
       JOIN placements p ON p.id = a.placement
       JOIN enrollments e ON e.id = p.enrollment_id
       JOIN registrations r ON r.id = e.registration_id
       WHERE r.account_id = $1
       ORDER BY a.recorded_at DESC`,
      [accountId]
    );

    res.json({ attendance: attendanceRes.rows });
  } catch (err) {
    console.error("Student attendance error:", err);
    res.status(500).json({ error: "Failed to load student attendance" });
  }
});

studentRouter.get("/me/exams", async (req, res) => {
  const accountId = req.user?.id;
  if (!accountId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    const examsRes = await pool.query(
      `SELECT ex.id, ex.edition, ex.maximum, ex.created_at,
              cv.edition AS edition_number,
              c.id AS course_id, c.title AS course_title,
              e.id AS enrollment_id
       FROM exams ex
       JOIN curriculum_versions cv ON cv.id = ex.edition
       JOIN courses c ON c.id = cv.course
       JOIN enrollments e ON e.course_id = c.id
       JOIN registrations r ON r.id = e.registration_id
       WHERE r.account_id = $1
       ORDER BY ex.created_at DESC`,
      [accountId]
    );

    res.json({ exams: examsRes.rows });
  } catch (err) {
    console.error("Student exams error:", err);
    res.status(500).json({ error: "Failed to load student exams" });
  }
});
