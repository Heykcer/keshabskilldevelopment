import type { Metadata } from "next";
import { cacheTag } from "next/cache";
import { QueryTypes } from "sequelize";
import {
  CMS_DEFAULTS,
  cmsPageContentSchema,
  type CmsPageContent,
  type CmsSlug,
} from "@/lib/cmsSchema";
import { getSequelize } from "@/server/db/sequelize";

export async function getPublishedCmsPage(
  slug: CmsSlug,
  locale = "en"
): Promise<CmsPageContent> {
  "use cache";
  cacheTag(`cms:${slug}`);

  const fallback = CMS_DEFAULTS[slug];
  try {
    const sequelize = getSequelize();
    const rows = await sequelize.query<{ sections: unknown }>(
      `SELECT cr.sections
       FROM cms_pages cp
       JOIN cms_revisions cr
         ON cr.page = cp.id AND cr.revision = cp.published_revision
       WHERE cp.locale = :locale AND cp.slug = :slug
       LIMIT 1`,
      {
        type: QueryTypes.SELECT,
        replacements: { locale, slug },
      }
    );

    if (!rows.length || !rows[0].sections) {
      return fallback;
    }

    const raw = rows[0].sections;
    const candidate =
      typeof raw === "object" && raw !== null && !Array.isArray(raw)
        ? {
            ...fallback,
            ...(raw as Record<string, unknown>),
            seo: {
              ...fallback.seo,
              ...(((raw as Record<string, unknown>).seo as Record<string, unknown>) ?? {}),
            },
          }
        : fallback;

    const parsed = cmsPageContentSchema.safeParse(candidate);
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

export function buildCmsMetadata(content: CmsPageContent): Metadata {
  return {
    title: content.seo.metaTitle,
    description: content.seo.metaDescription,
    openGraph: {
      title: content.seo.metaTitle,
      description: content.seo.metaDescription,
      images: content.seo.ogImage ? [content.seo.ogImage] : undefined,
    },
  };
}
