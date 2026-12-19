# 13. Implementation Roadmap & Release Gates (From Scratch)

**KSDF · Engineering Roadmap · 19 December 2026**
Baseline: **Next.js + Express.js only** (building from scratch without `KSDF-Admissions.zip`).

---

## Delivery Order

### 0 · Foundation & Infrastructure
- [ ] Set up monorepo structure (`apps/web`, `apps/api`, `db`, `contracts`, `ops`).
- [ ] Provision PostgreSQL 16 (local or Neon Free) and configure `pg` / Sequelize + migration runner.
- [ ] Add TypeScript + Zod validation to Express API and expose `GET /ready` health check.
- [ ] Create core database migrations (`001_core.sql`, `002_domain.sql`) and isolated synthetic seed fixtures.

### 1 · Identity & Authorization
- [ ] Implement accounts, password hashing (`argon2`), JWT access tokens (`jose`), and rotating refresh cookies + CSRF.
- [ ] Implement staff MFA (`@simplewebauthn/server`), password recovery, and session revocation.
- [ ] Build RBAC membership evaluation (branch/resource/teacher scopes) and negative isolation tests.

### 2 · Public Website & Managed Catalog
- [ ] Build public homepage, course catalog, course details, centers, and enquiry form (`submitInquiry`).
- [ ] Implement CMS pages, revisions, asset metadata, and publish/unpublish workflow.
- [ ] Verify zero-course fallback, multi-category filtering, and mobile/accessibility basics.

### 3 · Student & Branch Operations
- [ ] Build student registration, course applications, and withdrawal flow.
- [ ] Implement branch batch creation, timetable validation, and atomic seat-locking admission (`201` vs `409` concurrency).
- [ ] Add teacher assignment, session attendance, progress logging, and local/HQ-approved transfers.

### 4 · HQ, Employees & CRM
- [ ] Build employee directory, invitations, assignments, suspension, and duty handovers.
- [ ] Implement partner/franchise applications, agreements, fee records, and licensing.
- [ ] Build student & partner CRM pipelines, follow-ups, activity logs, and event-driven conversion.

### 5 · Assessments & Credentials
- [ ] Add Redis + BullMQ background worker and private S3-compatible file storage.
- [ ] Build exam windows, attempts, marks submission, and reviewed result publication.
- [ ] Implement eligibility checks and verifiable PDF certificate generation (PDFKit + QRCode), replacement, and revocation.

### 6 · Controlled Release
- [ ] Obtain HQ sign-off on open policy decisions (licensing, thresholds, retention, guardian access, budget).
- [ ] Pass load tests (5,000 sessions / 1,500 req/s), accessibility audit, security/RBAC tests, and independent DB restore drill.
- [ ] Launch to approved pilot branches before wider rollout.
