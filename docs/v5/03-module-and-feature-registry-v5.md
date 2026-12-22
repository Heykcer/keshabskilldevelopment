# 03 · Module & Feature Registry — V5

## 1. Public Website (`/`)
- **Homepage (`/`):** Hero with search/CTA, Explore by Interest, Featured Courses, Practice Makes Progress, Center Finder (Odisha map), Partner With Us, Footer.
- **Courses (`/courses`, `/courses/[slug]`):** Filterable catalog, syllabus/curriculum preview, batch availability.
- **Centers (`/centers`):** District-wise center directory with status (`Admissions Open`, `Upcoming Batch`, `Enquiry Open`).
- **Verify (`/verify`):** Public certificate verification by serial number.
- **Apply / Inquire (`/apply`, `/inquire`):** Lead capture and admission application submission.
- **Partners (`/partner`):** Partnership inquiry form.

## 2. Student Portal (`/student`)
- **Home:** Summary cards, upcoming classes, notices, quick actions.
- **Applications:** Track submitted applications, document status, seat confirmation.
- **My Learning:** Enrolled courses, module progress, study materials.
- **Schedule:** Weekly timetable and upcoming sessions.
- **Attendance:** Session-wise attendance percentage and history.
- **Exams:** Scheduled exam windows and hall tickets.
- **Results:** Published scores and grade breakdowns.
- **Certificates:** Downloadable verified certificates.
- **Help & Notices:** Center announcements and support tickets.

## 3. Branch Portal (`/branch`)
- **Overview:** Branch KPIs, pending inquiries, active batches.
- **Admissions:** Inquiry-to-application pipeline, document verification, seat confirmation.
- **Batches & Curriculum:** View assigned courses, curriculum modules, and enrolled students.
- **Attendance:** Daily session attendance marking.
- **Assessments:** Exam scheduling and score entry.
- **Fees & Receipts:** Fee collection tracking and receipt generation.
- **Staff:** Role-scoped views for Branch Manager, Counselor, and Instructor.

## 4. Head Office Portal (`/hq`)
- **Network Overview:** Cross-branch enrollment, completion, and revenue metrics.
- **Branches:** Branch directory, performance, and student rosters per branch.
- **Courses & Curriculum:** Master course catalog, syllabus authoring, publishing.
- **Partnerships:** Review and approve partner center applications.
- **Certificates:** Audit and revoke/reissue certificates.
- **Governance & Audit:** `audit_events` log viewer and role/membership management.
