import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

export const cmsRouter = Router();

cmsRouter.use(requireAuth);

const listPagesQuerySchema = z.object({
  locale: z.string().trim().min(1).max(32).optional(),
  slug: z.string().trim().min(1).max(200).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

const createPageSchema = z.object({
  locale: z.string().trim().min(1).max(32),
  slug: z.string().trim().min(1).max(200),
});

const createRevisionSchema = z.object({
  sections: z.array(z.record(z.string(), z.unknown())).default([]),
});

const revisionDecisionSchema = z.object({
  revision: z.number().int().min(1),
  decision: z.enum(["publish", "reject"]),
});

const uuidParamSchema = z.string().uuid();

cmsRouter.get("/pages", async (req, res) => {
  const parsed = listPagesQuerySchema.safeParse(req.query);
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

  const { locale, slug, limit, offset } = parsed.data;
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (locale) {
    params.push(locale);
    conditions.push(`locale = $${params.length}`);
  }
  if (slug) {
    params.push(slug);
    conditions.push(`slug = $${params.length}`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  params.push(limit, offset);
  const limitParam = `$${params.length - 1}`;
  const offsetParam = `$${params.length}`;

  try {
    const result = await pool.query(
      `SELECT id, locale, slug, published_revision, created_at
       FROM cms_pages
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT ${limitParam} OFFSET ${offsetParam}`,
      params
    );

    res.json({ pages: result.rows });
  } catch (err) {
    console.error("Failed to list CMS pages:", err);
    res.status(500).json({ error: "Unable to list CMS pages" });
  }
});

cmsRouter.post("/pages", async (req, res) => {
  const parsed = createPageSchema.safeParse(req.body);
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

  const { locale, slug } = parsed.data;

  try {
    const result = await pool.query(
      `INSERT INTO cms_pages (locale, slug)
       VALUES ($1, $2)
       RETURNING id, locale, slug, published_revision, created_at`,
      [locale, slug]
    );

    res.status(201).json({ page: result.rows[0] });
  } catch (err) {
    const pgErr = err as { code?: string };
    if (pgErr.code === "23505") {
      res.status(409).json({ error: "Page already exists for this locale and slug" });
      return;
    }
    console.error("Failed to create CMS page:", err);
    res.status(500).json({ error: "Unable to create CMS page" });
  }
});

cmsRouter.post("/pages/:id/revisions", async (req, res) => {
  const idParsed = uuidParamSchema.safeParse(req.params.id);
  if (!idParsed.success) {
    res.status(400).json({ error: "Invalid page id" });
    return;
  }

  const parsed = createRevisionSchema.safeParse(req.body);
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

  const pageId = idParsed.data;
  const { sections } = parsed.data;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const pageCheck = await client.query(
      `SELECT id FROM cms_pages WHERE id = $1`,
      [pageId]
    );
    if (pageCheck.rowCount === 0) {
      await client.query("ROLLBACK");
      res.status(404).json({ error: "Page not found" });
      return;
    }

    const nextRevResult = await client.query<{ next_revision: number }>(
      `SELECT COALESCE(MAX(revision), 0) + 1 AS next_revision
       FROM cms_revisions
       WHERE page = $1`,
      [pageId]
    );
    const nextRevision = nextRevResult.rows[0].next_revision;

    const insertResult = await client.query(
      `INSERT INTO cms_revisions (page, revision, sections)
       VALUES ($1, $2, $3::jsonb)
       RETURNING page, revision, sections, reviewer, published_at, created_at`,
      [pageId, nextRevision, JSON.stringify(sections)]
    );

    await client.query("COMMIT");
    res.status(201).json({ revision: insertResult.rows[0] });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Failed to create CMS revision:", err);
    res.status(500).json({ error: "Unable to create CMS revision" });
  } finally {
    client.release();
  }
});

cmsRouter.post("/revisions/:id/decisions", async (req, res) => {
  const idParsed = uuidParamSchema.safeParse(req.params.id);
  if (!idParsed.success) {
    res.status(400).json({ error: "Invalid page id" });
    return;
  }

  const parsed = revisionDecisionSchema.safeParse(req.body);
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

  const pageId = idParsed.data;
  const reviewerId = req.user!.id;
  const { revision, decision } = parsed.data;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const revResult =
      decision === "publish"
        ? await client.query(
            `UPDATE cms_revisions
             SET reviewer = $1, published_at = now()
             WHERE page = $2 AND revision = $3
             RETURNING page, revision, sections, reviewer, published_at, created_at`,
            [reviewerId, pageId, revision]
          )
        : await client.query(
            `UPDATE cms_revisions
             SET reviewer = $1
             WHERE page = $2 AND revision = $3
             RETURNING page, revision, sections, reviewer, published_at, created_at`,
            [reviewerId, pageId, revision]
          );

    if (revResult.rowCount === 0) {
      await client.query("ROLLBACK");
      res.status(404).json({ error: "Revision not found" });
      return;
    }

    if (decision === "publish") {
      await client.query(
        `UPDATE cms_pages
         SET published_revision = $1
         WHERE id = $2`,
        [revision, pageId]
      );
    }

    await client.query("COMMIT");
    res.json({ revision: revResult.rows[0] });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Failed to record CMS revision decision:", err);
    res.status(500).json({ error: "Unable to record CMS revision decision" });
  } finally {
    client.release();
  }
});
