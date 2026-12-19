-- 006_academics_exams_credentials.sql: Academics, exams, and credentials tables for KSDF

CREATE TABLE IF NOT EXISTS curriculum_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  edition INTEGER NOT NULL,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (course, edition)
);

CREATE TABLE IF NOT EXISTS modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  edition UUID NOT NULL REFERENCES curriculum_versions(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  position INTEGER NOT NULL,
  UNIQUE (edition, position)
);

CREATE TABLE IF NOT EXISTS class_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slot UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled',
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS attendance (
  session UUID NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
  placement UUID NOT NULL REFERENCES placements(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (session, placement)
);

CREATE TABLE IF NOT EXISTS topic_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session UUID NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
  module UUID NOT NULL REFERENCES modules(id) ON DELETE RESTRICT,
  notes TEXT,
  logged_by UUID REFERENCES accounts(id) ON DELETE SET NULL,
  logged_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  edition UUID NOT NULL REFERENCES curriculum_versions(id) ON DELETE RESTRICT,
  maximum NUMERIC NOT NULL CHECK (maximum > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS exam_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam UUID NOT NULL REFERENCES exams(id) ON DELETE RESTRICT,
  enrollment UUID NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  attempt_no INTEGER NOT NULL CHECK (attempt_no >= 1),
  status TEXT NOT NULL DEFAULT 'registered',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (exam, enrollment, attempt_no)
);

CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment UUID NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  award_type TEXT NOT NULL,
  verification_code TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'valid' CHECK (status IN ('valid', 'revoked', 'replaced')),
  replaces UUID REFERENCES certificates(id) ON DELETE SET NULL,
  object_key TEXT,
  digest TEXT,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_curriculum_versions_course ON curriculum_versions(course);
CREATE INDEX IF NOT EXISTS idx_modules_edition ON modules(edition);
CREATE INDEX IF NOT EXISTS idx_attendance_placement ON attendance(placement);
CREATE INDEX IF NOT EXISTS idx_topic_logs_session ON topic_logs(session);
CREATE INDEX IF NOT EXISTS idx_exams_edition ON exams(edition);
CREATE INDEX IF NOT EXISTS idx_exam_attempts_enrollment ON exam_attempts(enrollment);
CREATE UNIQUE INDEX IF NOT EXISTS idx_certificates_valid_award
  ON certificates(enrollment, award_type)
  WHERE status = 'valid';
