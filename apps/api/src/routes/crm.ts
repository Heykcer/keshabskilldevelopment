import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

export const crmRouter = Router();

crmRouter.use(requireAuth);

const listLeadsQuerySchema = z.object({
  pipeline: z.string().trim().min(1).optional(),
  stage: z.string().trim().min(1).optional(),
  branch: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

const createContactSchema = z.object({
  name: z.string().trim().min(1).max(160),
  phone: z.string().trim().min(1).max(32).optional().nullable(),
  email: z.string().trim().email().optional().nullable(),
});

const createLeadSchema = z.object({
  contact: z.string().uuid(),
  pipeline: z.string().trim().min(1).max(80),
  stage: z.string().trim().min(1).max(80).default("new"),
  branch: z.string().uuid().optional().nullable(),
  source: z.string().trim().min(1).max(80),
});

const createActivitySchema = z.object({
  notes: z.string().trim().min(1).max(4000),
});

const transitionLeadSchema = z.object({
  stage: z.string().trim().min(1).max(80),
  expectedVersion: z.number().int().min(1).optional(),
});

const uuidParamSchema = z.string().uuid();

crmRouter.get("/leads", async (req, res) => {
  const parsed = listLeadsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({
      error: "Validation failed",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database is not configured" });
    return;
  }

  const { pipeline, stage, branch, limit, offset } = parsed.data;
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (pipeline) {
    params.push(pipeline);
    conditions.push(`l.pipeline = $${params.length}`);
  }
  if (stage) {
    params.push(stage);
    conditions.push(`l.stage = $${params.length}`);
  }
  if (branch) {
    params.push(branch);
    conditions.push(`l.branch = $${params.length}`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  params.push(limit, offset);
  const limitParam = `$${params.length - 1}`;
  const offsetParam = `$${params.length}`;

  try {
    const result = await pool.query(
      `SELECT
         l.id,
         l.contact,
         c.name AS contact_name,
         c.phone AS contact_phone,
         c.email AS contact_email,
         l.pipeline,
         l.stage,
         l.branch,
         l.source,
         l.version,
         l.created_at
       FROM crm_leads l
       JOIN crm_contacts c ON c.id = l.contact
       ${whereClause}
       ORDER BY l.created_at DESC
       LIMIT ${limitParam} OFFSET ${offsetParam}`,
      params
    );

    res.json({ leads: result.rows });
  } catch (err) {
    console.error("Failed to list CRM leads:", err);
    res.status(500).json({ error: "Unable to list CRM leads" });
  }
});

crmRouter.post("/contacts", async (req, res) => {
  const parsed = createContactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Validation failed",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database is not configured" });
    return;
  }

  const { name, phone, email } = parsed.data;

  try {
    const result = await pool.query(
      `INSERT INTO crm_contacts (name, phone, email)
       VALUES ($1, $2, $3)
       RETURNING id, name, phone, email, created_at`,
      [name, phone ?? null, email ?? null]
    );

    res.status(201).json({ contact: result.rows[0] });
  } catch (err) {
    console.error("Failed to create CRM contact:", err);
    res.status(500).json({ error: "Unable to create CRM contact" });
  }
});

crmRouter.post("/leads", async (req, res) => {
  const parsed = createLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Validation failed",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database is not configured" });
    return;
  }

  const { contact, pipeline, stage, branch, source } = parsed.data;

  try {
    const result = await pool.query(
      `INSERT INTO crm_leads (contact, pipeline, stage, branch, source)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, contact, pipeline, stage, branch, source, version, created_at`,
      [contact, pipeline, stage, branch ?? null, source]
    );

    res.status(201).json({ lead: result.rows[0] });
  } catch (err) {
    const pgErr = err as { code?: string };
    if (pgErr.code === "23503") {
      res.status(400).json({ error: "Referenced contact or branch not found" });
      return;
    }
    console.error("Failed to create CRM lead:", err);
    res.status(500).json({ error: "Unable to create CRM lead" });
  }
});

crmRouter.post("/leads/:id/activities", async (req, res) => {
  const idParsed = uuidParamSchema.safeParse(req.params.id);
  if (!idParsed.success) {
    res.status(400).json({ error: "Invalid lead id" });
    return;
  }

  const parsed = createActivitySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Validation failed",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database is not configured" });
    return;
  }

  const leadId = idParsed.data;
  const actorId = req.user!.id;
  const { notes } = parsed.data;

  try {
    const result = await pool.query(
      `INSERT INTO crm_activities (lead, actor, notes)
       VALUES ($1, $2, $3)
       RETURNING id, lead, actor, notes, at_time`,
      [leadId, actorId, notes]
    );

    res.status(201).json({ activity: result.rows[0] });
  } catch (err) {
    const pgErr = err as { code?: string };
    if (pgErr.code === "23503") {
      res.status(404).json({ error: "Lead not found" });
      return;
    }
    console.error("Failed to create CRM activity:", err);
    res.status(500).json({ error: "Unable to create CRM activity" });
  }
});

crmRouter.post("/leads/:id/transitions", async (req, res) => {
  const idParsed = uuidParamSchema.safeParse(req.params.id);
  if (!idParsed.success) {
    res.status(400).json({ error: "Invalid lead id" });
    return;
  }

  const parsed = transitionLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Validation failed",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database is not configured" });
    return;
  }

  const leadId = idParsed.data;
  const { stage, expectedVersion } = parsed.data;

  try {
    const result = expectedVersion !== undefined
      ? await pool.query(
          `UPDATE crm_leads
           SET stage = $1, version = version + 1
           WHERE id = $2 AND version = $3
           RETURNING id, contact, pipeline, stage, branch, source, version, created_at`,
          [stage, leadId, expectedVersion]
        )
      : await pool.query(
          `UPDATE crm_leads
           SET stage = $1, version = version + 1
           WHERE id = $2
           RETURNING id, contact, pipeline, stage, branch, source, version, created_at`,
          [stage, leadId]
        );

    if (result.rowCount === 0) {
      if (expectedVersion !== undefined) {
        const exists = await pool.query(
          `SELECT id FROM crm_leads WHERE id = $1`,
          [leadId]
        );
        if (exists.rowCount && exists.rowCount > 0) {
          res.status(409).json({ error: "Lead version conflict" });
          return;
        }
      }
      res.status(404).json({ error: "Lead not found" });
      return;
    }

    res.json({ lead: result.rows[0] });
  } catch (err) {
    console.error("Failed to transition CRM lead:", err);
    res.status(500).json({ error: "Unable to transition CRM lead" });
  }
});

crmRouter.get("/metrics", async (_req, res) => {
  if (!pool) {
    res.status(503).json({ error: "Database is not configured" });
    return;
  }

  try {
    const [byStageResult, totalsResult] = await Promise.all([
      pool.query<{ pipeline: string; stage: string; count: string }>(
        `SELECT pipeline, stage, COUNT(*)::text AS count
         FROM crm_leads
         GROUP BY pipeline, stage
         ORDER BY pipeline, stage`
      ),
      pool.query<{ total_leads: string; total_contacts: string }>(
        `SELECT
           (SELECT COUNT(*)::text FROM crm_leads) AS total_leads,
           (SELECT COUNT(*)::text FROM crm_contacts) AS total_contacts`
      ),
    ]);

    res.json({
      totals: {
        leads: Number(totalsResult.rows[0]?.total_leads ?? 0),
        contacts: Number(totalsResult.rows[0]?.total_contacts ?? 0),
      },
      byPipelineStage: byStageResult.rows.map((row) => ({
        pipeline: row.pipeline,
        stage: row.stage,
        count: Number(row.count),
      })),
    });
  } catch (err) {
    console.error("Failed to fetch CRM metrics:", err);
    res.status(500).json({ error: "Unable to fetch CRM metrics" });
  }
});
