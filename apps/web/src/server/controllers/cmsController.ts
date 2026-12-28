import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { z } from "zod";
import {
  CMS_DEFAULTS,
  CMS_PAGE_META,
  CMS_SLUGS,
  cmsPageContentSchema,
  isValidCmsSlug,
} from "@/lib/cmsSchema";
import { getHqAuthUser } from "@/server/auth/session";
import { initModels } from "@/server/db/models";
import { getSequelize } from "@/server/db/sequelize";

const saveDraftSchema = z.object({
  sections: cmsPageContentSchema,
  summary: z.string().max(160).optional(),
});

const publishSchema = z.object({
  revision: z.number().int().min(1),
});

const restoreSchema = z.object({
  revision: z.number().int().min(1),
  publish: z.boolean().optional().default(true),
});

async function requireHqCms(req: Request, write: boolean) {
  const user = await getHqAuthUser(req);
  if (!user) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const { Membership } = initModels();
  const memberships = await Membership.findAll({
    where: { account_id: user.id, active: true },
    attributes: ["role"],
    raw: true,
  });

  const allowedRoles = write
    ? ["hq_admin", "hq_cms", "admin"]
    : ["hq_admin", "hq_cms", "hq_academics", "hq_auditor", "admin"];

  if (!memberships.some((m) => allowedRoles.includes(m.role))) {
    return {
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }
  return { user };
}

export async function listCmsPages(req: Request) {
  const auth = await requireHqCms(req, false);
  if ("error" in auth) return auth.error;

  const sequelize = getSequelize();
  const dbRows = await sequelize
    .query<{
      slug: string;
      published_revision: number | null;
      latest_revision: number | null;
      updated_at: string | null;
    }>(
      `SELECT cp.slug,
              cp.published_revision,
              MAX(cr.revision) AS latest_revision,
              MAX(cr.created_at) AS updated_at
       FROM cms_pages cp
       LEFT JOIN cms_revisions cr ON cr.page = cp.id
       WHERE cp.locale = 'en'
       GROUP BY cp.slug, cp.published_revision`,
      { type: QueryTypes.SELECT }
    )
    .catch(() => []);

  const bySlug = new Map(dbRows.map((r) => [r.slug, r]));
  const pages = CMS_SLUGS.map((slug) => {
    const row = bySlug.get(slug);
    return {
      slug,
      ...CMS_PAGE_META[slug],
      published_revision: row?.published_revision ?? null,
      latest_revision: row?.latest_revision ?? null,
      updated_at: row?.updated_at ?? null,
    };
  });

  return NextResponse.json({ pages });
}

export async function listCmsRevisions(req: Request, slug: string) {
  const auth = await requireHqCms(req, false);
  if ("error" in auth) return auth.error;

  if (!isValidCmsSlug(slug)) {
    return NextResponse.json({ error: "Unknown CMS page" }, { status: 404 });
  }

  const sequelize = getSequelize();
  const pages = await sequelize.query<{
    id: string;
    published_revision: number | null;
  }>(
    `SELECT id, published_revision FROM cms_pages WHERE locale = 'en' AND slug = :slug LIMIT 1`,
    { type: QueryTypes.SELECT, replacements: { slug } }
  );

  if (!pages.length) {
    return NextResponse.json({
      slug,
      publishedRevision: null,
      defaults: CMS_DEFAULTS[slug],
      revisions: [],
    });
  }

  const revisions = await sequelize
    .query(
      `SELECT cr.revision, cr.sections, cr.published_at, cr.created_at,
              a.email AS reviewer_email,
              CASE WHEN cp.published_revision = cr.revision THEN 'published' ELSE 'draft' END AS status
       FROM cms_revisions cr
       JOIN cms_pages cp ON cp.id = cr.page
       LEFT JOIN accounts a ON a.id = cr.reviewer
       WHERE cr.page = :pageId
       ORDER BY cr.revision DESC
       LIMIT 30`,
      { type: QueryTypes.SELECT, replacements: { pageId: pages[0].id } }
    )
    .catch(() => []);

  return NextResponse.json({
    slug,
    publishedRevision: pages[0].published_revision,
    defaults: CMS_DEFAULTS[slug],
    revisions,
  });
}

export async function createCmsRevision(req: Request, slug: string) {
  const auth = await requireHqCms(req, true);
  if ("error" in auth) return auth.error;

  if (!isValidCmsSlug(slug)) {
    return NextResponse.json({ error: "Unknown CMS page" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = saveDraftSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid CMS content", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const sequelize = getSequelize();
  const result = await sequelize.transaction(async (t) => {
    const pageRows = await sequelize.query<{ id: string }>(
      `INSERT INTO cms_pages (locale, slug)
       VALUES ('en', :slug)
       ON CONFLICT (locale, slug) DO UPDATE SET slug = EXCLUDED.slug
       RETURNING id`,
      { type: QueryTypes.SELECT, replacements: { slug }, transaction: t }
    );
    const pageId = pageRows[0].id;

    const maxRows = await sequelize.query<{ next_rev: number }>(
      `SELECT COALESCE(MAX(revision), 0) + 1 AS next_rev
       FROM cms_revisions WHERE page = :pageId`,
      { type: QueryTypes.SELECT, replacements: { pageId }, transaction: t }
    );
    const revision = Number(maxRows[0].next_rev);

    await sequelize.query(
      `INSERT INTO cms_revisions (page, revision, sections, reviewer)
       VALUES (:pageId, :revision, :sections::jsonb, :reviewer)`,
      {
        replacements: {
          pageId,
          revision,
          sections: JSON.stringify(parsed.data.sections),
          reviewer: auth.user.id,
        },
        transaction: t,
      }
    );

    await sequelize
      .query(
        `INSERT INTO audit_events (actor, action, target)
         VALUES (:actor, 'cms.draft.create', :target)`,
        { replacements: { actor: auth.user.id, target: pageId }, transaction: t }
      )
      .catch(() => {});

    return { pageId, revision };
  });

  return NextResponse.json(
    { ok: true, slug, revision: result.revision, status: "draft" },
    { status: 201 }
  );
}

export async function publishCmsPage(req: Request, slug: string) {
  const auth = await requireHqCms(req, true);
  if ("error" in auth) return auth.error;

  if (!isValidCmsSlug(slug)) {
    return NextResponse.json({ error: "Unknown CMS page" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = publishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Revision number is required" },
      { status: 400 }
    );
  }

  const sequelize = getSequelize();
  const pageId = await sequelize.transaction(async (t) => {
    const pages = await sequelize.query<{ id: string }>(
      `SELECT id FROM cms_pages WHERE locale = 'en' AND slug = :slug LIMIT 1`,
      { type: QueryTypes.SELECT, replacements: { slug }, transaction: t }
    );
    if (!pages.length) return null;

    const exists = await sequelize.query<{ revision: number }>(
      `SELECT revision FROM cms_revisions WHERE page = :pageId AND revision = :revision LIMIT 1`,
      {
        type: QueryTypes.SELECT,
        replacements: { pageId: pages[0].id, revision: parsed.data.revision },
        transaction: t,
      }
    );
    if (!exists.length) return null;

    await sequelize.query(
      `UPDATE cms_pages SET published_revision = :revision WHERE id = :pageId`,
      {
        replacements: { pageId: pages[0].id, revision: parsed.data.revision },
        transaction: t,
      }
    );

    await sequelize.query(
      `UPDATE cms_revisions
       SET published_at = now(), reviewer = :reviewer
       WHERE page = :pageId AND revision = :revision`,
      {
        replacements: {
          pageId: pages[0].id,
          revision: parsed.data.revision,
          reviewer: auth.user.id,
        },
        transaction: t,
      }
    );

    await sequelize
      .query(
        `INSERT INTO audit_events (actor, action, target)
         VALUES (:actor, 'cms.publish', :target)`,
        {
          replacements: { actor: auth.user.id, target: pages[0].id },
          transaction: t,
        }
      )
      .catch(() => {});

    return pages[0].id;
  });

  if (!pageId) {
    return NextResponse.json(
      { error: "Page or revision not found" },
      { status: 404 }
    );
  }

  revalidateTag(`cms:${slug}`, "max");
  revalidatePath(CMS_PAGE_META[slug].route);
  return NextResponse.json({
    ok: true,
    slug,
    publishedRevision: parsed.data.revision,
  });
}

export async function restoreCmsPage(req: Request, slug: string) {
  const auth = await requireHqCms(req, true);
  if ("error" in auth) return auth.error;

  if (!isValidCmsSlug(slug)) {
    return NextResponse.json({ error: "Unknown CMS page" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = restoreSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Revision number is required" },
      { status: 400 }
    );
  }

  const sequelize = getSequelize();
  const newRevision = await sequelize.transaction(async (t) => {
    const pages = await sequelize.query<{ id: string }>(
      `SELECT id FROM cms_pages WHERE locale = 'en' AND slug = :slug LIMIT 1`,
      { type: QueryTypes.SELECT, replacements: { slug }, transaction: t }
    );
    if (!pages.length) return null;
    const pageId = pages[0].id;

    const src = await sequelize.query<{ sections: unknown }>(
      `SELECT sections FROM cms_revisions WHERE page = :pageId AND revision = :rev LIMIT 1`,
      {
        type: QueryTypes.SELECT,
        replacements: { pageId, rev: parsed.data.revision },
        transaction: t,
      }
    );
    if (!src.length) return null;

    const maxRows = await sequelize.query<{ next_rev: number }>(
      `SELECT COALESCE(MAX(revision), 0) + 1 AS next_rev
       FROM cms_revisions WHERE page = :pageId`,
      { type: QueryTypes.SELECT, replacements: { pageId }, transaction: t }
    );
    const nextRev = Number(maxRows[0].next_rev);

    await sequelize.query(
      `INSERT INTO cms_revisions (page, revision, sections, reviewer, published_at)
       VALUES (:pageId, :nextRev, :sections::jsonb, :reviewer, CASE WHEN :publish THEN now() ELSE NULL END)`,
      {
        replacements: {
          pageId,
          nextRev,
          sections: JSON.stringify(src[0].sections),
          reviewer: auth.user.id,
          publish: parsed.data.publish,
        },
        transaction: t,
      }
    );

    if (parsed.data.publish) {
      await sequelize.query(
        `UPDATE cms_pages SET published_revision = :nextRev WHERE id = :pageId`,
        { replacements: { pageId, nextRev }, transaction: t }
      );
    }

    await sequelize
      .query(
        `INSERT INTO audit_events (actor, action, target)
         VALUES (:actor, 'cms.restore', :target)`,
        { replacements: { actor: auth.user.id, target: pageId }, transaction: t }
      )
      .catch(() => {});

    return nextRev;
  });

  if (!newRevision) {
    return NextResponse.json({ error: "Revision not found" }, { status: 404 });
  }

  if (parsed.data.publish) {
    revalidateTag(`cms:${slug}`, "max");
    revalidatePath(CMS_PAGE_META[slug].route);
  }
  return NextResponse.json({ ok: true, slug, revision: newRevision });
}
