-- 012_hq_auth_and_cms.sql:
-- Additive enhancements for CMS revision status/summary and default public page rows.
-- Leaves migrations 001-011 untouched.

ALTER TABLE cms_revisions
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'draft',
  ADD COLUMN IF NOT EXISTS summary TEXT;

INSERT INTO cms_pages (locale, slug)
VALUES
  ('en', 'home'),
  ('en', 'about'),
  ('en', 'courses'),
  ('en', 'centers'),
  ('en', 'inquire')
ON CONFLICT (locale, slug) DO NOTHING;

-- Backfill any existing published revisions cleanly
UPDATE cms_revisions cr
SET status = 'published'
FROM cms_pages cp
WHERE cp.id = cr.page
  AND cp.published_revision = cr.revision
  AND cr.status = 'draft';
