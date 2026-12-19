-- 005_membership_validity.sql: Add time-bound validity columns to memberships

ALTER TABLE memberships
  ADD COLUMN IF NOT EXISTS valid_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS valid_until TIMESTAMPTZ;
