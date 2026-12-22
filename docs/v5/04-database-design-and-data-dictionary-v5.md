# 04 · Database Design & Data Dictionary — V5

## 1. Core Schema Principles
- **PostgreSQL 16** with UUID primary keys (`gen_random_uuid()`).
- **Timestamps:** `created_at` and `updated_at` (`TIMESTAMPTZ`) on all core entities.
- **Soft Deletes / Statuses:** Explicit `status` enums rather than destructive deletes for operational records.

## 2. Core Tables
- `users`: `id`, `email`, `phone`, `full_name`, `password_hash`, `status`, `created_at`.
- `branches`: `id`, `code`, `name`, `district`, `address`, `status` (`active`, `onboarding`, `suspended`).
- `memberships`: `id`, `user_id`, `branch_id` (nullable for HQ), `role` (`student`, `instructor`, `counselor`, `branch_manager`, `hq_admin`), `valid_from`, `valid_until`.
- `courses`: `id`, `slug`, `title`, `category`, `duration_weeks`, `delivery_mode`, `status`.
- `course_modules`: `id`, `course_id`, `order_index`, `title`, `summary`, `hours`.
- `batches`: `id`, `branch_id`, `course_id`, `code`, `start_date`, `end_date`, `capacity`, `status`.
- `inquiries`: `id`, `branch_id`, `course_id`, `full_name`, `phone`, `email`, `status`, `assigned_to`.
- `applications`: `id`, `user_id`, `branch_id`, `course_id`, `batch_id`, `status`, `submitted_at`.
- `enrollments`: `id`, `application_id`, `user_id`, `batch_id`, `seat_number`, `status`, `enrolled_at`.
- `attendance_records`: `id`, `enrollment_id`, `session_date`, `status` (`present`, `absent`, `late`), `marked_by`.
- `assessments`: `id`, `batch_id`, `title`, `exam_date`, `max_marks`.
- `assessment_results`: `id`, `assessment_id`, `enrollment_id`, `marks_obtained`, `grade`, `published_at`.
- `certificates`: `id`, `enrollment_id`, `serial_number`, `issued_at`, `status` (`valid`, `revoked`).
- `audit_events`: `id`, `actor_id`, `action`, `target_type`, `target_id`, `metadata`, `created_at`.
