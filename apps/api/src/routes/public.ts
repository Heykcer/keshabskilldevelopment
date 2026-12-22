import { Router } from "express";
import { pool } from "../db.js";

export const publicRouter = Router();

publicRouter.get("/courses", async (_req, res) => {
  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    const result = await pool.query(
      `SELECT id, slug, title, created_at
       FROM courses
       WHERE published = true
       ORDER BY title ASC`,
    );
    res.json({ courses: result.rows });
  } catch (err) {
    console.error("Failed to fetch public courses:", err);
    res.status(500).json({ error: "Failed to fetch courses" });
  }
});

publicRouter.get("/courses/:slug", async (req, res) => {
  const slug = req.params.slug?.trim();
  if (!slug) {
    res.status(400).json({ error: "Course slug is required" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    const result = await pool.query(
      `SELECT id, slug, title, created_at
       FROM courses
       WHERE slug = $1 AND published = true
       LIMIT 1`,
      [slug],
    );

    if (result.rowCount === 0) {
      res.status(404).json({ error: "Course not found" });
      return;
    }

    res.json({ course: result.rows[0] });
  } catch (err) {
    console.error("Failed to fetch public course detail:", err);
    res.status(500).json({ error: "Failed to fetch course" });
  }
});

publicRouter.get("/centers", async (_req, res) => {
  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    const result = await pool.query(
      `SELECT id, code, name, admission_enabled, timezone
       FROM branches
       WHERE active = true
       ORDER BY name ASC`,
    );
    res.json({ centers: result.rows });
  } catch (err) {
    console.error("Failed to fetch public centers:", err);
    res.status(500).json({ error: "Failed to fetch centers" });
  }
});

publicRouter.get("/verify/:code", async (req, res) => {
  const code = req.params.code?.trim();
  if (!code) {
    res.status(400).json({ error: "Verification code is required" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    const result = await pool.query(
      `SELECT
         c.verification_code,
         c.award_type,
         c.status,
         c.issued_at,
         co.title AS course_title,
         co.slug AS course_slug
       FROM certificates c
       JOIN enrollments e ON e.id = c.enrollment
       JOIN courses co ON co.id = e.course_id
       WHERE c.verification_code = $1
       LIMIT 1`,
      [code],
    );

    if (result.rowCount === 0) {
      res.status(404).json({ error: "Certificate not found" });
      return;
    }

    res.json({ certificate: result.rows[0] });
  } catch (err) {
    console.error("Failed to verify certificate:", err);
    res.status(500).json({ error: "Failed to verify certificate" });
  }
});
