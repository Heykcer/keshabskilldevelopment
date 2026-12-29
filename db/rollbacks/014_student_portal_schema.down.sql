-- Rollback for 014_student_portal_schema.sql
-- Safe to run only in dev/staging rollback; removes additive Student Portal schema objects.

DROP TABLE IF EXISTS support_ticket_messages;
DROP INDEX IF EXISTS idx_support_tickets_reference_no;
ALTER TABLE support_tickets
  DROP COLUMN IF EXISTS resolved_at,
  DROP COLUMN IF EXISTS resolution_notes,
  DROP COLUMN IF EXISTS category,
  DROP COLUMN IF EXISTS reference_no;

DROP TABLE IF EXISTS notification_reads;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS auth_rate_limits;
DROP TABLE IF EXISTS password_reset_tokens;

DROP INDEX IF EXISTS idx_auth_sessions_active;
DROP INDEX IF EXISTS idx_auth_sessions_jti;
ALTER TABLE auth_sessions
  DROP COLUMN IF EXISTS jti;

ALTER TABLE exams DROP CONSTRAINT IF EXISTS exams_status_check;
ALTER TABLE exams
  DROP COLUMN IF EXISTS status,
  DROP COLUMN IF EXISTS instructions,
  DROP COLUMN IF EXISTS venue,
  DROP COLUMN IF EXISTS end_time,
  DROP COLUMN IF EXISTS start_time,
  DROP COLUMN IF EXISTS exam_date,
  DROP COLUMN IF EXISTS title;

DROP INDEX IF EXISTS idx_class_sessions_batch_date;
ALTER TABLE class_sessions
  DROP COLUMN IF EXISTS status_note,
  DROP COLUMN IF EXISTS trainer_id,
  DROP COLUMN IF EXISTS room,
  DROP COLUMN IF EXISTS end_time,
  DROP COLUMN IF EXISTS start_time,
  DROP COLUMN IF EXISTS session_date,
  DROP COLUMN IF EXISTS batch_id;

DROP INDEX IF EXISTS idx_registrations_reference_no;
ALTER TABLE registrations
  DROP COLUMN IF EXISTS remarks,
  DROP COLUMN IF EXISTS reference_no;

ALTER TABLE courses
  DROP COLUMN IF EXISTS description;

ALTER TABLE accounts
  DROP COLUMN IF EXISTS updated_at,
  DROP COLUMN IF EXISTS address,
  DROP COLUMN IF EXISTS date_of_birth,
  DROP COLUMN IF EXISTS phone,
  DROP COLUMN IF EXISTS full_name;
