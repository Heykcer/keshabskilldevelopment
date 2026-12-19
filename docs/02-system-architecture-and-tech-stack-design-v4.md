# 2. System Architecture and Tech Stack Design — V4

<b>Keshab Skill Development Foundation · Design draft 4.0 · 19 December 2026</b><br />Requirements <mention url="https://app.notion.com/p/43b334c15d1c8170ab77f97501975450">1. Problem Analysis and Product Requirements — V4</mention><br />Earlier design <mention url="https://app.notion.com/p/402334c15d1c83fa9266819c00ad6593">Franchise Education Platform — Production Technica bd2198bd833083c2a295018746c92c18</mention>

<b>Decision</b> — Build one modular backend with PostgreSQL and a separately deployed worker. Head Office governs curriculum and credentials. Branches operate classrooms through a connected web application. One student identity follows the learner across placements.

## 1. Architecture pattern and technology stack

### Deployment decision · ₹0 to start

<b>Initial budget</b> — ₹0 incremental infrastructure spend using existing equipment. No purchase, payment method, paid overage or automatic plan upgrade is authorized. Free quotas are shared and can change. Record projected monthly costs and obtain approval before enabling charges. Do not assume free production availability.

| Stage | Deployment | Release boundary |
| --- | --- | --- |
| Development · ₹0 | Run Next.js, Express, PostgreSQL, Redis, BullMQ worker, private local file storage and local mail capture on an existing machine. Use pnpm workspaces and Docker Compose or compatible local containers. | Synthetic data. Stop and restart each dependency to test failure handling. No uptime commitment. |
| Optional demo · ₹0 within limits | Serve a Next.js static export and /api/v1 from one Render Free Express service on the provider hostname. Use Neon Free PostgreSQL. Use sample media, test email and simulated certificate jobs. | One origin, one sleeping process, no durable local disk or continuously running worker. Disable real uploads, external messages and issuance. |
| Production · approval required | Run Next.js and Express behind one HTTPS gateway. Separate workers, managed PostgreSQL failover, redundant Redis, private versioned storage and independent backups. | Admit real records only after load, access, restore and failover checks. Cost depends on region, traffic, storage and agreed availability. |

<b>Demo limits</b> — Render Free provides 750 instance hours per workspace per month and sleeps after 15 idle minutes. Without a payment method, quota exhaustion can suspend service or builds. Neon Free lists 100 CU-hours per project per month and a short restore window. Check current terms and account eligibility before provisioning. At 70% of any quota notify the owner. At 85% pause nonessential builds and jobs. At 95% switch the demo to local fixtures and preserve existing data.

### Production controls and evidence

| Quality | Design | Test before release |
| --- | --- | --- |
| Scalability | Stateless web and API replicas. Scale API on sustained latency and saturation, workers on oldest pending job age. Keep combined connection pools below the database connection budget with a reserve for recovery. | Ramp to 5,000 active sessions and burst to 1,500 requests/s on staging. Measure catalog reads, admissions and result traffic separately. |
| Security | Server-side authorization per operation, branch-scoped row policies and a non-owner runtime role. Require privileged MFA, short access tokens, rotating secure refresh cookies and CSRF checks. Encrypt traffic, data and backups. Keep secrets server-side. | Test cross-branch requests, stale grants, expired sessions, private downloads and cache leakage. Review dependencies and logs. |
| Redundancy | At least two web and API replicas across independent failure domains. Use a standby database with tested promotion, redundant queue infrastructure and workers with expiring leases. Keep cache separate from durable queue data. | Drain one replica and interrupt a worker mid-job. Promote standby in staging. Confirm one enrollment and one award per valid request. |
| Reliability | Commit business records and outbox together. Retry transient failures up to three total attempts. Reconcile uncertain outcomes. Serve safe cached public pages during disruption. Never show success on an uncommitted write. | Target 99.5% monthly portal availability. Measure success from outside the app. Alert on 5xx spikes, failed backups, oldest job age and replication lag. |
| Recovery | Encrypted daily backups in an independent failure domain, versioned PDFs and a proposed 30-day rolling backup window subject to retention review. Enable point-in-time recovery for tighter objectives. | Restore into isolation monthly, reconcile certificates and audit history, record elapsed time. RPO ≤24 hours or ≤1 hour with validated PITR. RTO ≤4 hours. |
| Performance | CDN for public assets, responsive images and video posters. Cache only published content. Coordinate cache invalidation across replicas. Add pagination and measure slow SQL. | Warm p95 reads ≤400 ms, writes ≤500 ms, errors below 0.5%, FCP ≤1.8 s on agreed 4G. Track cold starts separately. Accept bulk jobs in under one second and process ≥100 awards/minute. |

<b>Incident handling</b> — Assign a release owner and backup. On failure, drain unhealthy nodes, pause affected writes when integrity is uncertain, restore or roll back, then reconcile outbox and jobs before reopening. Never downgrade authorization when cache or identity checks fail.<br /><b>Provider references</b> — [Render Free](https://render.com/docs/free) · [Neon pricing](https://neon.com/pricing) · [Next.js static export](https://nextjs.org/docs/app/guides/static-exports) · [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting) · [PostgreSQL row policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) · [OWASP sessions](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

### Why a modular monolith · Production topology

Admission needs a seat reservation, enrollment, placement and audit entry to succeed together. A single database transaction keeps that operation simple for the three-person team. Microservices would introduce network calls and cross-service recovery for the same workflow. PDF generation has different resource needs, so it runs in a separate process from the same codebase.

```mermaid
flowchart TD
 U["HQ, branch, teacher and student portals"] --> E["Same-origin HTTPS gateway"]
 E --> W["Next.js web app"]
 E --> A["Express REST API"]
 A --> D[("PostgreSQL and transactional outbox")]
 A --> R[("Redis cache and rate limits")]
 D --> P["Outbox publisher"]
 P --> Q["BullMQ queue in dedicated Redis"]
 Q --> B["Certificate and notification worker"]
 B --> D
 B --> S["Private PDF storage"]
 B --> M["Email provider"]
 A -->|"Authorized download"| S
```

| Layer | Selected stack | Responsibility |
| --- | --- | --- |
| Web | Next.js App Router, React, TypeScript, TanStack Query | Responsive role-specific screens, forms and server data |
| HTTP API | Node.js LTS, Express, TypeScript, Zod | Validate inputs and enforce workflow permissions |
| Contract | OpenAPI 3.1, generated TypeScript client | Keep request, response and error schemas consistent |
| Persistence | PostgreSQL, Sequelize, reviewed SQL migrations | Transactions, constraints, row policies and indexes |
| Background work | BullMQ and Redis | Queue PDF generation, notifications and exports |
| Documents | PDFKit, QRCode, private S3-compatible storage | Versioned templates, PDFs and verification links |
| Authentication | Argon2id, jose, WebAuthn via SimpleWebAuthn | Passwords, signed access tokens and privileged MFA |
| Operations | Docker, GitHub Actions, OpenTelemetry, structured logs | Reproducible releases and request tracing |
| Tests | Vitest, Supertest, Playwright, k6 | Domain, contract, browser and load tests |

### Module ownership

| Module | Owns | V4 requirements |
| --- | --- | --- |
| Identity and organization | Users, permissions, licenses, staffing | FR-01–04, 16, 24, 31–38 |
| Admissions | Student identity, registration, placement, transfers | FR-05–06, 09, 26, 30 |
| Academics | Syllabus editions, teaching sessions, attendance | FR-07, 14–15, 17, 22 |
| Review and reporting | Evidence, decisions, dashboards, exports | FR-08, 20–21, 27–28 |
| Exams | Windows, attempts, grades and published revisions | FR-10, 18–19 |
| Credentials | Eligibility, issuance, status and replacement | FR-11–13, 23 |
| Communications | Guardian authorization and notices | FR-25, 29 |

Each module owns its writes. Cross-module commands call application services using a shared transaction. Persist audit and outbox rows before commit. Publish events after commit. Consumers deduplicate by event ID. Read dashboards from indexed projections with a visible refresh time. Never use cached totals to authorize an award.

### Deployment and validation

Use separate development, staging and production databases, secrets and buckets. Route /api to stateless API containers behind a load balancer. Keep database and Redis private. Separate queue storage from evictable cache data. Deploy backward-compatible migrations before code, run smoke tests, then retire old columns in a later release.

- Test V4 targets with 5,000 active sessions and bursts of 1,500 requests per second. Measure errors below 0.5%, p95 reads within 400 ms, writes within 500 ms and first contentful paint within 1.8 seconds on the agreed 4G profile.
- Benchmark bulk acceptance under one second and 100 completed certificates per minute. Measure queue age, failures, database pool saturation and dashboard freshness. Target 99.5% monthly availability.
- Restore encrypted backups in staging before launch. Proposed recovery limits are 24 hours of data loss and four hours to restore service. Evaluate one-hour recovery points using point-in-time recovery. Hosting and cost remain open until benchmark results are available.

### Four delivery surfaces · FR-39–49

Keep one modular backend. Render published pages through Next.js. The publishing worker triggers a static rebuild for previews or revalidation on the production runtime. Invalidate affected pages on publication, rollback and catalog changes. Check live availability again on submission. Route authenticated users to /student, /branch or /hq using current memberships.

```mermaid
flowchart TD
 P["Public website"] --> I["Inquiry intake"]
 H["HQ"] --> C["CMS review and publish"]
 C --> P
 H --> F["Franchise pipeline"]
 H --> S["Student pipeline"]
 B["Branch"] --> S
 I --> S
 I --> F
 I --> Q["General support inbox"]
 S --> A["Admissions"]
 A --> T["Student workspace"]
 F --> R["Partner onboarding"]
 R --> B
```

CMS owns editorial content. The catalog owns course and branch facts. CRM owns prospects and follow-ups. Admissions and franchise operations remain authoritative for enrollment and activation.

## 2. Database schema and data modelling

### Admission pilot · 19 December 2026

[KSDF-Pilot.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-13ee3f66e47c819193097abdc874076c_883bf05758888191b07a1be8849e601e&account_id=personal) includes a PostgreSQL migration, test fixtures, TypeScript guards and contract generator. Use disposable synthetic data only. The SQL file is the physical dictionary for this first workflow. The broader model below remains the target.

- <b>Identity and scope</b> — branches default to disabled. Grants use actor, branch and permission as their key with start, expiry and revocation checks. Only the trusted backend supplies the actor.
- <b>Seat allocation</b> — lock the approved registration, verify current permission, check the request key and expected version, then lock the matching batch. Count placements under READ COMMITTED. Commit enrollment, placement, registration change, admission log and EnrollmentConfirmed outbox event together.
- <b>Integrity</b> — composite foreign keys preserve branch and course. One enrollment per registration and one initial placement per enrollment. Before transfers, replace the latter constraint with dated placement history and prevent overlapping active placements.
- <b>Runnable branch demo</b> — [KSDF-Admissions.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-e23a9893490c8191a80459e1881bfdfe_883bf05758888191b07a1be8849e601e&account_id=personal) supersedes the standalone pilot for local testing. Includes the Next.js form, Express admission endpoint, PostgreSQL migrations, a 68-table draft dictionary and proposed responsibilities for 114 contract operations. Only admission is connected end to end. Use synthetic data and the local demo identity only.
- <b>Verified locally</b> — clean npm install and build, form submission, simultaneous requests for one seat (201 and 409), replay, stale version, revocation and restore into a separate database on the same server. Restore checks covered enrollment, placement, event and admission log counts. Full disaster recovery and production access control remain open.

### Permissions and transitions

[permissions.csv](https://chatgpt.com/library?file_id=libfile_fde3_f-b42e801c1d8881918381bb81793434da_883bf05758888191b07a1be8849e601e&account_id=personal) maps each method and route to a proposed permission or authentication boundary. Deny missing grants. Role assignments require HQ approval. Enforce ownership and scope on every record, including replays.

- Student access is self-only. Withdrawal is allowed from PENDING, WAITLISTED or APPROVED. ADMITTED requires a separate exit workflow.
- Branch admissions require ksdf.admitStudent for that branch. Teachers require ksdf.saveAttendance and an active assignment to the batch. Reject duplicate placement IDs before writing.
- Only authorized HQ partner reviewers can read or decide a franchise application. Read its version before review. PENDING can become APPROVED, REVISION\_REQUESTED or REJECTED. Approval alone grants no branch access.
- Require separate authority for grant changes and publishing. Recheck current membership after revocation. Deny self-grants. Production still needs a full employee-to-role mapping, session invalidation tests and an independent recovery drill.

### Core relationships

```mermaid
erDiagram
 FRANCHISE ||--o{ BRANCH : operates
 BRANCH ||--o{ BATCH : hosts
 COURSE ||--o{ CURRICULUM_VERSION : publishes
 CURRICULUM_VERSION ||--o{ BATCH : governs
 STUDENT ||--o{ REGISTRATION : submits
 REGISTRATION ||--o| ENROLLMENT : creates
 ENROLLMENT ||--o{ PLACEMENT : retains
 BATCH ||--o{ PLACEMENT : receives
 BATCH ||--o{ CLASS_SESSION : schedules
 CLASS_SESSION ||--o{ ATTENDANCE : records
 PLACEMENT ||--o{ ATTENDANCE : receives
 ENROLLMENT ||--o{ EXAM_ATTEMPT : takes
 ENROLLMENT ||--o{ CERTIFICATE : earns
```

Use UUID primary keys, UTC timestamptz fields and explicit local time zones for schedules. In the tables below, id is implicit and fields ending in \_id reference the corresponding parent. Store marks as numeric values, dates as date and states as checked text. Mutable records carry an integer version for concurrent edits.

### Logical schema

| Tables | Key fields and constraints |
| --- | --- |
| users, auth\_sessions, mfa\_credentials | Unique normalized email, password\_hash, status. Sessions store user\_id, family\_id, refresh\_hash, expiry and revocation time. Keep WebAuthn credential IDs unique. |
| franchises, branches, licenses | branches.franchise\_id, unique branch code, timezone, status. Licenses carry franchise\_id, optional branch\_id, effective dates and status. |
| memberships, role\_permissions, teacher\_assignments | user\_id, role, branch\_id, valid dates. HQ scope is explicit. Assign teachers to specific batch IDs. |
| students, guardian\_permissions | Unique student number, optional unique user\_id. Guardian links record student\_id, recipient, allowed fields, consent and revocation dates. |
| courses, curriculum\_versions, modules, topics | Unique course\_id and edition pair. Order modules and topics within their parent. Freeze published editions. |
| batches, rooms, timetable\_slots | branch\_id, curriculum\_version\_id, capacity, delivery\_mode, room\_id and time range. Enforce positive capacity and prevent room and teacher overlaps. |
| registrations, enrollments | student\_id, course\_id, application branch, status. Unique enrollment per accepted registration. Preserve completed or withdrawn enrollments for repeats. |
| placements, transfers | enrollment\_id, batch\_id, start and end timestamps. Transfer rows carry source, destination, decision actor, effective time and topic mapping. |
| class\_sessions, attendance, session\_topics | batch\_id, instructor\_id, start, end, status. One attendance row per session and placement. Link each topic once per session. |
| progress\_submissions, evidence\_items, review\_decisions | Batch, optional enrollment, revision, evidence references, reviewer, outcome, reason and timestamp. Preserve earlier decisions. |
| exams, exam\_windows, exam\_attempts, result\_revisions | Curriculum edition, branch window, enrollment\_id, attempt number, marks, maximum, publication time and approver. Unique attempt number per exam and enrollment. |
| eligibility\_policies, eligibility\_checks | Versioned thresholds, required assessments, attendance rules, evidence revision IDs, evaluation time and blocking reasons. |
| certificates, certificate\_jobs, job\_items | enrollment\_id, award\_type, verification\_code, status, replaces\_id, object key, digest and template version. Unique job item per enrollment and award. |
| audit\_events, outbox\_events, idempotency\_keys, deliveries | Actor, scope, event ID, target, time and correlation ID. Store request digest and response reference for safe replay. |

### Integrity rules

1. <b>Scope</b> — Use composite foreign keys for branch-owned relationships, including batch and session. Keep student identity global. A placement determines access to academic records during that period.
2. <b>Admission</b> — Lock the batch row, check license and capacity, then create enrollment and placement together. Every admission or transfer into the batch uses the same lock. Lock multiple batches in stable ID order.
3. <b>Transfers</b> — Use a PostgreSQL exclusion constraint on enrollment and half-open placement time ranges to prevent overlaps. Close the source and open the destination atomically. Carry forward only reviewed topic mappings.
4. <b>Attendance</b> — Count conducted sessions within placement dates. Exclude cancellations. Return null when there is no denominator. Count each required topic once and separate submitted from verified coverage.
5. <b>Awards</b> — Use a unique partial index on enrollment\_id and award\_type for valid credentials. A replacement transaction supersedes the previous award and activates the new one together. Preserve the previous verification status.
6. <b>Indexes</b> — Start with registrations by branch, status and creation time, reviews by branch, state and submission time, sessions by batch and start time, and a unique verification code index. Confirm plans against representative data.

### Workforce model · FR-31–38

Keep workforce administration inside the identity and organization module. Existing staff invitations use the same employee and membership services. A partner’s staff directory exposes only approved operational fields to HQ.

| Relation | Fields and invariants |
| --- | --- |
| employees | UUID, employer reference, employee number unique per employer, work contact, optional user reference, status, start and end dates |
| departments, designations | Employer, name, active flag. Retire referenced entries instead of deleting them. |
| employment\_assignments | Employee, department, designation, manager and validity interval. Serialize reporting changes and reject cycles for overlapping dates. |
| work\_locations | Assignment, HQ or branch, effective interval. Require a branch ID for local work. Multiple centers are separate rows. |
| roles, permissions, role\_permissions | Custom named roles map to an allowlist of actions. Version edits and preview affected users. |
| memberships | One user, role, scope and validity interval per grant, linked to the relevant work location. Record authorizer and revocation time. |
| staff\_invitations, handovers | Single-use expiring invitation digest. Track open duties, original actor, incoming assignee and handover status. |

```mermaid
erDiagram
 EMPLOYEE ||--o{ EMPLOYMENT_ASSIGNMENT : holds
 DEPARTMENT ||--o{ EMPLOYMENT_ASSIGNMENT : groups
 DESIGNATION ||--o{ EMPLOYMENT_ASSIGNMENT : labels
 EMPLOYMENT_ASSIGNMENT ||--o{ WORK_LOCATION : covers
 WORK_LOCATION ||--o{ MEMBERSHIP : scopes
 ROLE ||--o{ MEMBERSHIP : grants
 ROLE ||--o{ ROLE_PERMISSION : contains
 PERMISSION ||--o{ ROLE_PERMISSION : defines
```

<b>Authorization</b> — Check active employment, time, employer, action and target scope together for each workforce request. HQ location alone gives no global rights. Never combine the permission of one grant with the branch of another. Block self-approval even with multiple roles. Recheck delayed work before execution.<br /><b>Offboarding</b> — In one transaction end affected grants, invalidate invitations and sessions, record audit events and queue handover. An unresolved assignment must never delay suspension. Preserve unrelated student and partner relationships. Recheck active grants on the next request.

### CMS and CRM schema

| Tables | Keys and constraints |
| --- | --- |
| cms\_pages, cms\_revisions, cms\_assets | Unique locale and slug. Revisions unique by page and revision number. Link the published pointer to a revision of the same page. Store reviewer, publication time, asset rights and alt text. |
| inquiry\_receipts, support\_messages | Unique submission key and request digest. Store type, source, receipt time and routing status. No automatic account creation. |
| crm\_contacts, contact\_preferences | Contact ID, normalized lookup fields, channel, purpose, permission state and timestamp. Shared phone numbers are allowed. |
| crm\_leads, crm\_stages, crm\_stage\_history | Contact, pipeline, permitted stage, source, optional course, owner, branch, version and closure reason. Require HQ ownership for franchise records. Index scope, stage and created time. |
| crm\_assignments, crm\_activities, crm\_followups | Lead, effective assignment dates, actor, event type, notes and due time. One current assignment per lead. Index open tasks by owner and due time. |
| franchise\_applications, franchise\_reviews | Link applicant, proposed location, restricted document references, decision actor, agreement status and fee evidence. |
| crm\_conversions | Unique lead, one typed target pointing to enrollment or activated branch, event ID and timestamp. Enforce target uniqueness per outcome type. |
| automation\_rules, automation\_runs | Later release. Version triggers and conditions. Unique rule version, event and action combination. |

### Homepage catalog contract · CAT-01–08

Store the ordered homepage configuration with each CMS revision. Each placement has a stable ID, section type, position, enabled flag, display window, content references and media references. Validate against registered section types and prevent arbitrary executable markup.

- Assemble the published page from active, approved references. Omit inactive modules and their navigation anchors. Never show sample content as a production fallback.
- Aggregate impact figures from reviewed reports with an observation date. Display no counter until sign-off. Require documented publication permission for learner stories and identifiable gallery media.
- Use unique posters and clips, captions, keyboard controls and reduced-motion alternatives. Load below-fold media on demand. Avoid autoplaying multiple videos.
- Preview without changing published state. Publish the complete revision atomically, invalidate affected caches on schedule changes and retain rollback history.
- Test expired notices, an unavailable verification endpoint, missing media, zero published courses, empty news, repeated assets and reordering at mobile width.

Keep academic facts in the catalog, availability in branch operations and presentation order in the CMS. Use stable IDs for joins and routes. A rename must never break an inquiry, selection or existing enrollment.

| Relation | Ownership and constraints |
| --- | --- |
| course\_categories, course\_category\_mappings | Published categories with unique slug, display order and a unique course and category pair |
| branch\_courses | Branch and course pair, effective dates and availability. Resolve open seats from batches at request time. |
| featured\_courses | CMS revision, course ID and rank. Skip unpublished references and fill remaining positions from the published catalog. |
| course\_media | Reference existing cms\_assets with purpose, alt text, poster and optional captions. Validate distinct asset IDs and file digests across visible homepage slots. |

- <b>GET /api/v1/public/home</b> returns ordered visible sections, featured course IDs and media references. The frontend maps section types to reusable components.
- <b>GET /api/v1/public/courses</b> accepts categoryId, q, centerId, cursor and limit. Return items, nextCursor and category counts. Each item carries an ID, slug, title, category IDs and optional metadata. Resolve details by ID. Never select layout by course name.
- <b>GET /api/v1/public/centers</b> accepts city, state, postalCode and optional courseId. Recheck selection on application. General inquiries allow a null course ID and free-text interest.
- Invalidate dependent views after changes to publication, media, ranking or branch offerings. Exclude stale references from public reads. Preserve archived versions for academic records.
- Test with 0, 1, 5 and 500 offerings. Rename a category, retire a featured course, remove a center and repeat a media upload. Verify updates without a frontend deployment.

## 3. API contract design

### Workforce API additions

| Route | Permission and behavior |
| --- | --- |
| GET /employees and GET /branches/\{id\}/staff | Scoped directory read. Filter by employer, center, department and status. |
| POST /employees | Employee create. Return 201 or 409 on duplicate employee number. |
| POST /departments and POST /designations | Organization setup. PATCH individual records to rename or retire. |
| POST /employees/\{id\}/assignments | Assignment manage. Validate reporting lines, dates and location ownership. |
| POST /roles and PATCH /roles/\{id\} | Role manage. Reject changes that indirectly elevate the editor. |
| POST /employees/\{id\}/access-preview | Calculate effective access and conflicts without saving. |
| POST /employees/\{id\}/grants | Authorized grant administrator. Revalidate scope and permissions under lock. |
| POST /employees/\{id\}/invitations | Invitation send. Return 202 and expire earlier outstanding invitations. |
| POST /employees/\{id\}/suspend | Employee suspend. Return 200 with affected scopes and handover count. |

Apply the API conventions below. Require idempotency keys for workforce commands and version checks for changes to existing records. Test expired cover, indirect privilege changes, conflicting assignments and termination during an open session. [Authorization reference](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

Use JSON over HTTPS under <code>/api/v1</code>. Use UUIDs for resource IDs and ISO 8601 UTC timestamps. Return X-Request-Id on all responses. Document nullable fields, allowed enum values, permissions and examples in OpenAPI. Additive changes stay in v1. Breaking changes require a new major path.

- <b>Lists</b> — Return items and nextCursor. Default limit 25, maximum 100. Sort by createdAt and id. Bind opaque cursors to filters and actor scope.
- <b>Writes</b> — Require Idempotency-Key for registration, admission, transfers and issuance. Scope by actor, route and key. Replay the recorded result for identical input after permission checks. Return 409 for changed input. Require If-Match for versioned updates and decisions. Return 428 if missing and 412 if stale.
- <b>Validation</b> — Reject unknown write fields. Resolve actor and branch permissions server-side. Never accept role, verified status or final eligibility from a student request.

### Core endpoints

Paths below omit the common prefix. Braces indicate UUID path parameters except for verification codes.

| Method and path | Caller and input | Successful response |
| --- | --- | --- |
| POST /auth/login | Email and password | 200 session or 202 MFA challenge |
| POST /auth/mfa/verify | Challenge ID and WebAuthn assertion | 200 session |
| POST /auth/refresh | Refresh cookie and CSRF proof | 200 rotated session |
| POST /auth/logout | Current session and CSRF proof | 204 revoked |
| POST /auth/password-reset-requests | Email | 202 generic acknowledgement |
| POST /auth/password-resets | One-time token and new password | 204 sessions revoked |
| POST /branches | HQ sends franchiseId, code, timezone | 201 branch |
| POST /branches/\{id\}/status | HQ sends status and reason | 200 updated branch |
| POST /branches/\{id\}/staff | Owner sends email and permitted role | 201 invitation |
| POST /courses/\{id\}/versions | HQ sends ordered modules and rules | 201 draft edition |
| POST /curriculum-versions/\{id\}/publish | HQ confirms version | 200 frozen edition |
| POST /branches/\{id\}/batches | Owner sends edition, capacity, teacher and schedule | 201 batch |
| GET /courses | Published catalog filtered by branch | 200 page |
| POST /registrations | Student sends courseId and branchId | 201 pending application |
| POST /registrations/\{id\}/admit | Authorized staff send batchId | 201 enrollment and placement |
| POST /transfers | Owner sends enrollmentId, targetBatchId and effectiveAt | 201 transfer request |
| POST /transfers/\{id\}/decisions | Owner for local move or HQ for cross-branch move | 200 decision |
| PUT /sessions/\{id\}/attendance | Assigned teacher sends placementId and status per row | 200 saved roster |
| POST /progress-submissions | Teacher sends batchId, sessionIds and topicIds | 201 submitted revision |
| POST /progress-submissions/\{id\}/decisions | HQ sends outcome and reason | 201 review record |
| POST /exams | HQ sends edition, maximum marks and windows | 201 exam |
| POST /attempts/\{id\}/results | Assigned teacher sends marks or absence | 201 result revision |
| POST /results/\{id\}/publish | HQ confirms reviewed revision | 200 published result |
| GET /me/enrollments | Student requests own academic history | 200 page |
| GET /enrollments/\{id\}/eligibility | HQ requests current evaluation | 200 eligible flag and reasons |
| POST /certificate-jobs | HQ sends one or more enrollment IDs and award type | 202 job and Location header |
| GET /certificate-jobs/\{id\} | HQ requests job status | 200 counts and item outcomes |
| GET /certificates/\{id\}/download | Holder or HQ | 200 private PDF stream |
| POST /certificates/\{id\}/revoke | HQ sends reason | 200 revoked status |
| GET /verify/\{code\} | External lookup when approved | 200 minimal status or 404 |

### Example contract for asynchronous issuance

```javascript
POST /api/v1/certificate-jobs HTTP/1.1
Content-Type: application/json
Authorization: Bearer <access-token>
Idempotency-Key: 5c12593d-a39e-40aa-a8ac-1c76a880a8f3

{"enrollmentIds":["22217e67-23dc-4673-b43f-2e57000003de"],"awardType":"COURSE_COMPLETION"}
```

```javascript
HTTP/1.1 202 Accepted
Location: /api/v1/certificate-jobs/7d41cad7-0f22-4328-a45c-30338b93914b
Content-Type: application/json

{"id":"7d41cad7-0f22-4328-a45c-30338b93914b","status":"QUEUED","total":1}
```

A 202 confirms durable acceptance. The worker checks eligibility again before activating a certificate. Each item ends as ISSUED, SKIPPED or FAILED. Poll until COMPLETED, PARTIAL or FAILED. Show reason codes such as RESULT\_UNPUBLISHED and ALREADY\_ISSUED.

### Error contract

Use application/problem+json. Return 400 for malformed requests, 401 for missing authentication, 403 for forbidden actions, 404 for inaccessible objects, 409 for state conflicts, 422 for invalid field values and 429 with Retry-After for throttling.

```json
{
  "type": "urn:ksdf:problem:batch-full",
  "title": "The selected batch has no remaining seats",
  "status": 409,
  "code": "BATCH_FULL",
  "requestId": "req_42fa",
  "retryable": false
}
```

### Certificate processing and recovery

```mermaid
sequenceDiagram
 participant H as HQ
 participant A as API
 participant D as PostgreSQL
 participant W as Queue and worker
 participant S as Private storage
 H->>A: Submit award request
 A->>D: Commit job, items, audit and outbox
 A-->>H: 202 and job location
 D-->>W: Publisher relays committed event
 W->>D: Claim item and check eligibility
 alt Eligible
 W->>S: Stage PDF under stable item key
 W->>D: Lock and recheck evidence before activation
 D-->>W: Record issuance or skip with reason
 else Blocked
 W->>D: Record blocking reasons
 end
 H->>A: Read job outcomes
```

Retry transient failures with exponential backoff for up to three total attempts. Reconcile uncertain writes against the stored object and award record before retrying. Remove abandoned staging objects after reconciliation. Provide an operator queue for unresolved failures.

### Platform API · OpenAPI 3.1 · Draft 3

[KSDF-Platform-API.openapi.yaml](https://chatgpt.com/library?file_id=libfile_fde3_f-baef8ced011c8191ad2c395f18cc8d78_883bf05758888191b07a1be8849e601e&account_id=personal)<br /><b>Current integration draft</b> — 114 operations across 97 paths and 101 schemas. Includes the 11 original public operations. Use one generated client for the platform.

| Tag | Operations | Implementation focus |
| --- | --- | --- |
| Authentication | 11 | Registration, recovery, sessions, MFA and workspaces |
| Student | 13 | Applications, profile, academic records and downloads |
| Branch | 17 | Enrollment, transfers, sessions, attendance and marks |
| Head Office | 20 | Curriculum, academic decisions and awards |
| Workforce | 19 | Staff, organization and grants |
| CRM | 13 | Lead activity, partner reviews and application links |
| CMS | 10 | Drafts, decisions and assets |
| Public | 11 | Catalog, centers, inquiries and verification |
| Use the operation-level security declarations and scope descriptions. For conditional writes, send the quoted resource version in If-Match. Reuse an Idempotency-Key only for identical retries. Refresh after 412 and show changed data. Treat 202 as pending. |  |  |
| <b>Release gates</b> — Validate deployed responses, scope isolation, grant revocation, seat concurrency, workflow transitions and file handling. Confirm MFA enrollment and recovery, detailed WebAuthn payloads, reporting and integration extensions before production. Schema checks do not enforce database or workflow rules. |  |  |

### Earlier public-only handoff · OpenAPI 3.1

[KSDF-Public-API.openapi.yaml](https://chatgpt.com/library?file_id=libfile_fde3_f-9c90c83d167081919ee61db059993a98_883bf05758888191b07a1be8849e601e&account_id=personal) · Draft 1.0.0 · 11 public operations · 16 schemas<br />The file defines proposed wire formats under <code>/api/v1</code>. Generate the TypeScript client from the YAML and keep UI view models separate. Use synthetic examples only in development. Authenticated student, branch and HQ endpoints remain in the architecture outline.

| Request | Integration decision |
| --- | --- |
| GET /public/home and GET /public/pages/\{slug\} | Render visible placements in server order. Discard drafts. |
| GET /public/categories | Resolve labels by stable ID. Follow nextCursor until null. |
| GET /public/courses/featured?ids=id1,id2 | Pass up to 50 ordered UUIDs from home. Omit retired entries. Do not fetch each card separately. |
| GET /public/courses | Filter by q, categoryId and centerId. Use limit 12 by default, 100 maximum. Reset cursor on change. |
| GET /public/courses/by-slug/\{slug\} | Load full detail directly after refresh. Replace an old slug with the returned canonical slug. |
| GET /public/courses/\{id\} | Use stable UUID for known courses. Detail includes outcomes, optional eligibility and description. |
| GET /public/courses/\{id\}/offerings | Optional centerId. Only OPEN allows an application. Recheck seats when admitting. |
| GET /public/centers | Combine city, state, postalCode and courseId as needed. Preserve the postal code as text. |
| POST /public/inquiries | Send Idempotency-Key. Reuse on identical retries within the proposed 24-hour window. Changed payload with same key returns 409. |
| GET /verify/\{code\} | Feature gated. Show VALID, REVOKED or REPLACED. Treat 404 as unavailable. Never display personal fields. |

### Inquiry example

```json
{"type":"STUDENT","name":"Example Learner","preferredChannel":"EMAIL","email":"learner@example.com","noticeAcknowledged":true,"courseId":null,"interest":"Course guidance"}
```

FRANCHISE requires location. GENERAL requires message. PHONE requires a phone number. A 202 response confirms durable receipt only.

```json
{"reference":"INQ-DEMO-001","status":"RECEIVED","receivedAt":"2026-12-19T06:00:00Z"}
```

Use X-Request-Id for troubleshooting. Read application/problem+json error codes. Preserve inputs on 422, respect Retry-After on 429 and retry transient failures only when safe. Do not send a second inquiry after an ambiguous timeout with a fresh key.<br /><b>Integration gate</b> — Confirm endpoint names, request-key lifetime and verification policy against the backend. Test returned JSON against the schemas before replacing fixtures.

### Portal and CRM contract additions

All routes inherit the v1 conventions. Scope writes by active role and validate state on the server.

| Route | Input and outcome |
| --- | --- |
| GET /public/pages/\{slug\} | Published content only. Return 404 for drafts. |
| POST /public/inquiries | Type, contact, preferences and relevant course, branch or location fields. Return 202 with opaque receipt after commit. |
| POST /cms/pages/\{id\}/revisions | Editor supplies content and media references. Return 201 draft. |
| POST /cms/revisions/\{id\}/decisions | Publisher submits return, publish or restore with version and reason. Reject stale revisions with 412. |
| GET /crm/leads | Filter visible pipeline, stage, branch, owner, source and next due date. Cursor-paginated results. |
| POST /crm/leads | Staff intake. Return 201 with lead ID and review flag. |
| POST /crm/leads/\{id\}/assignments | Validate owner membership and branch. Require HQ authority for cross-branch reassignment. |
| POST /crm/leads/\{id\}/activities | Record interaction and optional next due time. Return 201. |
| POST /crm/leads/\{id\}/transitions | Validate expected stage, version and reason. Reject direct conversion or invalid moves with 409. |
| POST /crm/leads/\{id\}/applications | Link a verified existing application or start one in the matching business module. Return 201 or replay prior result. |
| GET /crm/metrics | Return scoped cohort counts, confirmed conversions, overdue totals and observation timestamp. |

<b>Reliable handoff</b> — Commit receipt and outbox together. A worker routes once by receipt ID. Keep unresolved items in an HQ queue. Consume EnrollmentConfirmed and BranchActivated events idempotently. Reconcile missing links before reporting success. Use due-task scans for reminders. Before outbound delivery recheck channel permission, ownership and closure. Hold ambiguous delivery results for human review.<br /><b>Access boundaries</b> — Enforce visibility through each lead and active assignment, including search, exports, notes and counts. Return a limited contact projection. Branch staff cannot traverse to franchise documents. Keep private files outside public media. Rate-limit anonymous intake, validate uploads, sanitize editor content and audit publication, assignment, merges and decisions. [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

## 4. Security and authentication blueprint

### Session lifecycle

1. Students verify their own account. Staff join through single-use, scoped invitations. Hash passwords with Argon2id and unique salts. Store only SHA-256 digests of high-entropy reset and verification tokens. Return generic recovery responses.
2. Require WebAuthn MFA for HQ, owners and other privileged accounts. Bind challenges to the login transaction, expected origin and relying party. Complete authentication only after successful verification. Record recovery and credential changes.
3. Issue a signed access token valid for at most 15 minutes. Validate signature, allowed algorithm, issuer, audience, expiry and session ID. Hold it in browser memory. Keep personal academic data out of tokens.
4. Store an opaque rotating refresh token in a host-only Secure, HttpOnly, SameSite=Lax cookie. Store its digest server-side. Check origin and a session-bound CSRF token on cookie-authenticated writes. Rotate atomically and revoke the family on reuse. Serialize refresh requests across tabs.
5. Verify current membership and session state on protected requests. Revoke sessions on logout, password reset, deactivation or privilege removal. Require fresh MFA for certificate revocation and privileged role grants.

### Authorization boundaries

| Actor | Allowed scope | Explicit restriction |
| --- | --- | --- |
| HQ | Organization-wide review, curriculum, transfer decisions and issuance | Cannot approve own evidence |
| Owner | Explicitly assigned branches, staff and admissions | Cannot grant HQ access or verify progress |
| Administrator | Delegated branch operations | No implicit grading or owner rights |
| Teacher | Assigned batches during active assignment | Cannot publish grades or browse other classes |
| Student | Own registrations, published results and credentials | Cannot change marks or select another identity |
| Guardian | Approved fields during active permission | No access after revocation |
| Worker | Claimed job and required records | No interactive account or broad administrative access |

Use deny-by-default application policies and PostgreSQL row-level security on scoped tables. Set validated actor context transaction-locally on each pooled connection. Apply both read and write policies. Use a non-owner runtime role without BYPASSRLS and force row security where applicable. Keep migrations separate. Test missing context, pooled connection reuse and cross-branch joins.

### Threats and controls

| Risk | Required control | Verification |
| --- | --- | --- |
| Unauthorized branch access | Scope every query, export, cache key and download by current permission | Branch A receives no Branch B data, including after transfer |
| Session abuse | Rate limits by account and origin, generic errors, MFA and rotation | Revoked families cannot refresh |
| Altered grades or awards | Immutable revisions, independent review and append-only audit | Reconstruct original and corrected decisions |
| Disclosure through PDF links | Private bucket, authorized streaming, no shared caching | Former staff cannot fetch a file using an old link |
| Credential forgery | Random 128-bit verification code, protected SHA-256 digest and authoritative status lookup | Replaced codes show superseded status. A digest alone never establishes authenticity |
| Sensitive logs | Redact tokens, passwords, verification codes and student details | Inspect logs and traces with synthetic records |
| Data loss | TLS 1.2 or higher, AES-256 at rest, managed keys and versioned encrypted backups | Restore records and validate PDF digests |

### Release checks and open decisions

- [ ] Run concurrent last-seat admission and transfer tests. Verify capacity, audit and placement consistency.
- [ ] Run the V2 pilot cases and automated role-by-resource tests. Include paused branches, missing results, corrected marks, duplicate jobs and revoked certificates.
- [ ] Validate contract compatibility, migration rollback, mobile accessibility, load and backup recovery in staging.
- [ ] Obtain HQ decisions on partner versus branch licensing, admission authority, grading rules, retention, guardian access and public lookup fields. Keep optional disclosure disabled until approved.
- [ ] Confirm hosting budget, expected peak traffic and recovery objectives before sizing production.

### Engineering references

[PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) · [OWASP session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) · [OWASP CSRF prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) · [RFC 9700 refresh token protection](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14)

