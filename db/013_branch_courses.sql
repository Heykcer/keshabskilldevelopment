-- 013_branch_courses.sql:
-- Additive mapping table enforcing that published courses are assigned to authorized branches.
-- Leaves migrations 001-012 untouched.

CREATE TABLE IF NOT EXISTS branch_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  active BOOLEAN NOT NULL DEFAULT true,
  admission_open BOOLEAN NOT NULL DEFAULT true,
  assigned_by UUID REFERENCES accounts(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (branch_id, course_id)
);

CREATE INDEX IF NOT EXISTS idx_branch_courses_branch_active
  ON branch_courses(branch_id, active);

CREATE INDEX IF NOT EXISTS idx_branch_courses_course_active
  ON branch_courses(course_id, active);

-- Backfill currently published courses to currently active branches so live catalogs stay valid
INSERT INTO branch_courses (branch_id, course_id, active, admission_open)
SELECT b.id, c.id, true, b.admission_enabled
FROM branches b
CROSS JOIN courses c
WHERE b.active = true
  AND c.published = true
ON CONFLICT (branch_id, course_id) DO NOTHING;
