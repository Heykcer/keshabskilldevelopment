import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

export const hqRouter = Router();

hqRouter.use(requireAuth);

const createCourseSchema = z.object({
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  title: z.string().min(2).max(200),
  published: z.boolean().optional().default(false),
});

const auditQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

async function hasHqAccess(accountId: string): Promise<boolean> {
  if (!pool) return false;
  const res = await pool.query(
    `SELECT 1
     FROM memberships
     WHERE account_id = $1
       AND status = 'active'
       AND valid_from <= now()
       AND (valid_until IS NULL OR valid_until > now())
       AND (role LIKE 'hq_%' OR role = 'admin')
     LIMIT 1`,
    [accountId]
  );
  return (res.rowCount ?? 0) > 0;
}

hqRouter.get("/dashboard", async (req, res) => {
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
    if (!(await hasHqAccess(actorId))) {
      res.status(403).json({ error: "HQ access required" });
      return;
    }

    const [branchesRes, coursesRes, auditRes] = await Promise.all([
      pool.query("SELECT id, code, name, active, admission_enabled, created_at FROM branches ORDER BY created_at DESC"),
      pool.query("SELECT id, slug, title, published, created_at FROM courses ORDER BY created_at DESC"),
      pool.query("SELECT id, actor, action, target, at_time FROM audit_events ORDER BY at_time DESC LIMIT 20"),
    ]);

    res.json({
      branches: branchesRes.rows,
      courses: coursesRes.rows,
      recentAuditEvents: auditRes.rows,
    });
  } catch (err) {
    console.error("HQ dashboard error:", err);
    res.status(500).json({ error: "Failed to load HQ dashboard" });
  }
});

hqRouter.post("/courses", async (req, res) => {
  const parsed = createCourseSchema.safeParse(req.body);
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
    if (!(await hasHqAccess(actorId))) {
      res.status(403).json({ error: "HQ access required" });
      return;
    }

    const { slug, title, published } = parsed.data;
    const courseRes = await pool.query(
      `INSERT INTO courses (slug, title, published)
       VALUES ($1, $2, $3)
       RETURNING id, slug, title, published, created_at`,
      [slug, title, published]
    );
    const course = courseRes.rows[0];

    await pool.query(
      `INSERT INTO audit_events (actor, action, target) VALUES ($1, $2, $3)`,
      [actorId, "hq.course.create", course.id]
    );

    res.status(201).json({ course });
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && (err as { code: string }).code === "23505") {
      res.status(409).json({ error: "Course slug already exists" });
      return;
    }
    console.error("Create course error:", err);
    res.status(500).json({ error: "Failed to create course" });
  }
});

hqRouter.get("/audit", async (req, res) => {
  const parsed = auditQuerySchema.safeParse(req.query);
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

  try {
    if (!(await hasHqAccess(actorId))) {
      res.status(403).json({ error: "HQ access required" });
      return;
    }

    const { limit, offset } = parsed.data;
    const auditRes = await pool.query(
      `SELECT id, actor, action, target, at_time
       FROM audit_events
       ORDER BY at_time DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    res.json({
      events: auditRes.rows,
      limit,
      offset,
    });
  } catch (err) {
    console.error("HQ audit error:", err);
    res.status(500).json({ error: "Failed to load audit events" });
  }
});
