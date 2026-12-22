# 06 · Business Rules & State Machines — V5

## 1. Admission & Enrollment State Machine
- **Inquiry:** `new` -> `contacted` -> `converted` | `closed`
- **Application:** `submitted` -> `under_review` -> `approved` -> `seat_confirmed` | `rejected`
- **Rule:** Approval alone does **not** reserve a seat. A seat is only reserved when `status` transitions to `seat_confirmed` with an assigned `batch_id` and `capacity` check.

## 2. Attendance & Eligibility
- Minimum attendance threshold (e.g., 75%) is evaluated before exam hall ticket generation.
- Attendance can only be marked by an `instructor` or `branch_manager` belonging to the batch's `branch_id`.

## 3. Assessment & Certification
- `assessment_results` must be published before a `certificate` can be issued.
- Each `certificate` receives a unique `serial_number` verifiable via `GET /api/v1/public/verify/:serial`.
- Revoking a certificate immediately updates `status = 'revoked'` and logs an `audit_event`.
