-- 007_crm_cms_outbox.sql: CRM, CMS, and transactional outbox tables for KSDF

CREATE TABLE IF NOT EXISTS crm_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS crm_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact UUID NOT NULL REFERENCES crm_contacts(id) ON DELETE CASCADE,
  pipeline TEXT NOT NULL,
  stage TEXT NOT NULL,
  branch UUID REFERENCES branches(id) ON DELETE SET NULL,
  source TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS crm_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead UUID NOT NULL REFERENCES crm_leads(id) ON DELETE CASCADE,
  actor UUID NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
  notes TEXT NOT NULL,
  at_time TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS franchise_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead UUID NOT NULL REFERENCES crm_leads(id) ON DELETE CASCADE,
  location TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted',
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cms_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  locale TEXT NOT NULL,
  slug TEXT NOT NULL,
  published_revision INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (locale, slug)
);

CREATE TABLE IF NOT EXISTS cms_revisions (
  page UUID NOT NULL REFERENCES cms_pages(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL CHECK (revision >= 1),
  sections JSONB NOT NULL DEFAULT '[]'::jsonb,
  reviewer UUID REFERENCES accounts(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (page, revision)
);

CREATE TABLE IF NOT EXISTS outbox (
  event_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kind TEXT NOT NULL,
  enrollment UUID REFERENCES enrollments(id) ON DELETE SET NULL,
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_crm_leads_contact ON crm_leads(contact);
CREATE INDEX IF NOT EXISTS idx_crm_leads_branch_stage ON crm_leads(branch, stage);
CREATE INDEX IF NOT EXISTS idx_crm_activities_lead ON crm_activities(lead);
CREATE INDEX IF NOT EXISTS idx_franchise_applications_lead ON franchise_applications(lead);
CREATE INDEX IF NOT EXISTS idx_outbox_undelivered ON outbox(created_at) WHERE delivered_at IS NULL;
