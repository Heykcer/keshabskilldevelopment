-- 014_student_portal_schema.sql
-- Additive, reversible schema extensions strictly for KSDF Student Portal completion.
-- Leaves all existing tables and data intact. Rollback script: db/rollbacks/014_student_portal_schema.down.sql

-- 1. Student identity fields on accounts (read-only for students; managed by admin/branch)
ALTER TABLE accounts
  ADD COLUMN IF NOT EXISTS full_name TEXT,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS date_of_birth DATE,
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- 2. Basic course description for My Learning
ALTER TABLE courses
  ADD COLUMN IF NOT EXISTS description TEXT;

-- 3. Application reference number and staff remarks
ALTER TABLE registrations
  ADD COLUMN IF NOT EXISTS reference_no TEXT,
  ADD COLUMN IF NOT EXISTS remarks TEXT;

UPDATE registrations
SET reference_no = 'KSDF-APP-' || upper(right(replace(id::text, '-', ''), 12))
WHERE reference_no IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_registrations_reference_no
  ON registrations (reference_no)
  WHERE reference_no IS NOT NULL;

-- 4. Schedule session metadata (date, time, room, trainer, batch, status note)
ALTER TABLE class_sessions
  ADD COLUMN IF NOT EXISTS batch_id UUID REFERENCES batches(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS session_date DATE,
  ADD COLUMN IF NOT EXISTS start_time TEXT,
  ADD COLUMN IF NOT EXISTS end_time TEXT,
  ADD COLUMN IF NOT EXISTS room TEXT,
  ADD COLUMN IF NOT EXISTS trainer_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS status_note TEXT;

CREATE INDEX IF NOT EXISTS idx_class_sessions_batch_date
  ON class_sessions (batch_id, session_date);

-- 5. Exam metadata (name, date, time, venue, instructions, status)
ALTER TABLE exams
  ADD COLUMN IF NOT EXISTS title TEXT,
  ADD COLUMN IF NOT EXISTS exam_date DATE,
  ADD COLUMN IF NOT EXISTS start_time TEXT,
  ADD COLUMN IF NOT EXISTS end_time TEXT,
  ADD COLUMN IF NOT EXISTS venue TEXT,
  ADD COLUMN IF NOT EXISTS instructions TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'scheduled';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'exams_status_check'
  ) THEN
    ALTER TABLE exams
      ADD CONSTRAINT exams_status_check
      CHECK (status IN ('scheduled', 'ongoing', 'completed', 'cancelled'));
  END IF;
END $$;

-- 6. Server-side JWT session revocation support (reuses existing auth_sessions)
ALTER TABLE auth_sessions
  ADD COLUMN IF NOT EXISTS jti TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_auth_sessions_jti
  ON auth_sessions (jti)
  WHERE jti IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_auth_sessions_active
  ON auth_sessions (account_id, expires_at)
  WHERE revoked_at IS NULL;

-- 7. Password recovery tokens (SHA-256 hashed, single-use, expiring)
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_account
  ON password_reset_tokens (account_id, created_at DESC);

-- 8. Rate-limiting state for auth/recovery endpoints
CREATE TABLE IF NOT EXISTS auth_rate_limits (
  rate_key TEXT PRIMARY KEY,
  window_start TIMESTAMPTZ NOT NULL DEFAULT now(),
  attempts INTEGER NOT NULL DEFAULT 1,
  locked_until TIMESTAMPTZ
);

-- 9. Student notifications + course/batch/branch announcements & per-student read receipts
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES accounts(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  batch_id UUID REFERENCES batches(id) ON DELETE CASCADE,
  category TEXT NOT NULL DEFAULT 'general'
    CHECK (category IN ('general', 'application', 'schedule', 'attendance', 'exam', 'result', 'certificate', 'support')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  link_tab TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (account_id IS NOT NULL OR branch_id IS NOT NULL OR course_id IS NOT NULL OR batch_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_notifications_account_created
  ON notifications (account_id, created_at DESC)
  WHERE account_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_notifications_targets
  ON notifications (branch_id, course_id, batch_id, created_at DESC);

CREATE TABLE IF NOT EXISTS notification_reads (
  notification_id UUID NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (notification_id, account_id)
);

CREATE INDEX IF NOT EXISTS idx_notification_reads_account
  ON notification_reads (account_id, read_at DESC);

-- 10. Support ticket reference number, category, resolution & reply history
ALTER TABLE support_tickets
  ADD COLUMN IF NOT EXISTS reference_no TEXT,
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'general',
  ADD COLUMN IF NOT EXISTS resolution_notes TEXT,
  ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMPTZ;

UPDATE support_tickets
SET reference_no = 'KSDF-TKT-' || upper(right(replace(id::text, '-', ''), 12))
WHERE reference_no IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_support_tickets_reference_no
  ON support_tickets (reference_no)
  WHERE reference_no IS NOT NULL;

CREATE TABLE IF NOT EXISTS support_ticket_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
  sender_role TEXT NOT NULL DEFAULT 'student'
    CHECK (sender_role IN ('student', 'branch', 'hq', 'system')),
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_support_ticket_messages_ticket
  ON support_ticket_messages (ticket_id, created_at ASC);
