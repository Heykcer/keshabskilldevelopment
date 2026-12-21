# 14. Architecture Audit — 22 Workflow Review

<b>19 December 2026 · Architecture and engineering review · Proposed corrections</b>

## Decision

<b>Proceed with synthetic development and UI exploration. Hold live admissions and real personal data.</b> Keep Next.js, Express and PostgreSQL in a modular monolith. The immediate problem is disagreement about what an admission, account and permission mean across the product, API and database.<br />Decision baseline — <mention url="https://app.notion.com/p/43b334c15d1c81e7b2d9ec474ff70dac">Worflow</mention>. Later explicit choices take precedence over earlier proposals. Examples and recommendations remain provisional. No company policy has been approved by this audit.<br />Scope — 19 existing content pages under the project including the workflow log, three portal guides, company profile and legacy requirements. Checked [KSDF-Admissions.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-e23a9893490c819193097abdc874076c_883bf05758888191b07a1be8849e601e&account_id=personal) against the working files. All archived files matched. This review covers documentation and local synthetic tests. No production environment, live data, external provider terms, legal compliance or deployed access controls were assessed.

## Evidence from the running schema and contract

Applied db/001.sql, db/002.sql and db/demo.sql to a fresh isolated PostgreSQL database in single-user mode. Each case below describes actual behavior. Concurrency and disaster recovery were not repeated.

| Check | Observed | Required correction |
| --- | --- | --- |
| Queue cardinality · apps/api/app.ts lines 50–64 | With two registrations, the actual queue SQL returned 2 rows for one batch, 4 for two, and 0 for none. The web form uses registration ID as its key and the first row for seats. | Query applications once and fetch eligible batches separately. Show batch-specific capacity. Assert 2 applications in all three cases. |
| Duplicate application · db/001.sql line 7 | A second pending registration for a student with an approved application in the same course succeeded. | Enforce one open application by person and course across centers. Concurrent retries must resolve to one reference. Preserve withdrawn and historical records. |
| First Student ID · db/002.sql line 9 | Creating a pre-admission student without student\_no failed. Registration requires an existing student. | Separate internal identity from the public student number. Allocate the number once transactionally at first admission, including two concurrent courses. |
| Awaiting Batch · Flow 10 | Empty admission body failed schema validation. SQL with no batch raised batch mismatch. The handler requires a UUID and returns ACTIVE via an inner placement join. | Separate enrollment from placement. Support confirmed enrollment without a seat, timetable or attendance. Emit one conversion. |
| Transfer history · db/001.sql lines 8–9 | A normal admission succeeded. Adding a second placement to that enrollment failed on placements\_enrollment\_key. Branch is also fixed by a composite key. | Preserve origin branch separately. Introduce dated placements and one active placement per enrollment. Count active seats and unexpired holds only. |
| Contract validation | OpenAPI 3.1 draft 3 passed structural validation. Both CSV inventories cover all 114 operation IDs. 97 paths, 101 schemas, 68 tables and 295 columns. | Structural validity says nothing about end-to-end coverage. Only POST /api/v1/registrations/\{id\}/admit is wired from the contract. The demo queue and readiness route are helpers. |
| Schema fixtures | LoginInput rejected a Student ID login. Verification rejected a preview URL. SaveAttendanceInput accepted conflicting statuses for one placement under standard JSON Schema. | Add identifier handling and an approved preview response. Wire the existing guards.ts uniqueness check to the future attendance handler. A custom schema annotation alone does not enforce it. |

## Release blockers

### P0 · Account authority and private data

apps/api/app.ts uses a shared demo token and one hard-coded actor. The SQL function reads grants directly, while memberships and role\_permissions are separate. Establish one effective authorization decision using the verified account, active role, location, action and record. Keep developers in a separate technical workspace. Reject ordinary HR access to partner payroll and block CRM note disclosure through detail, search, exports and shared contacts. Resolve the owner exception explicitly before widening access.<br /><b>Pass condition</b> — two independently authenticated branches cannot read each other’s data. Revocation invalidates active sessions and replay. A former employee sees only their permitted documents until the deadline.

### P0 · Admission, capacity and transfers

The pilot locks the target batch and records enrollment plus outbox in one transaction. Retain those protections. Split admission from placement and keep the two paths explicit.

```mermaid
flowchart TD
    A[Approved application] --> B{Batch selected?}
    B -->|No| C[Admitted awaiting batch]
    B -->|Yes| D[Check capacity and holds]
    D -->|Full| E[Waitlist]
    D -->|Available| F[Admit and place]
    C --> G[Allocate later with capacity check]
    G --> H[Active placement]
    F --> H
    E --> D
```

The waitlist is pre-admission. Later placement must not mint a second number, enrollment or conversion. Use an idempotent consumer for each event. The current app writes an outbox row but has no delivery worker. Define a placement-change event separately. The current admission log has no expiry mechanism despite draft 3’s 24-hour replay policy.<br /><b>Pass condition</b> — expiration, retries, transfer and simultaneous admission cannot oversell a seat. On failed transfer, the original placement survives.

### P0 · Public credentials versus private results

Flow 15 limits result access to authenticated students. Flow 16 makes the certificate publicly viewable. A printed grade or student number becomes public even if the results endpoint is private. Decide which fields may be printed publicly, including for minors and external PDFs. Separate the public rendering from the private file. Recheck holds and current published result version immediately before issuance. Preserve the existing unique valid-award constraint.<br /><b>Pass condition</b> — an open re-evaluation stops a queued award. A retried job issues once. A replaced code cannot display the old document as currently valid.

### P0 · Attendance and access to evidence

The current design centers on manual rows and mandatory evidence. Flow 13 selects biometric events, optional attachments and automatic progress acceptance. Define device-to-session matching, duplicate handling, outage resolution, correction window, retention and the fallback for learners who cannot use the device. Proposed default — use attendance events with opaque identifiers and keep raw biometric material out of the app. Do not infer absence from a failed device or delivered hours from a planned timetable.<br /><b>Pass condition</b> — replayed events count once, unresolved events stay visible, and a correction preserves its reason. Validate with simulated devices before collecting real data.

## Traceability across all 22 decisions

P0 blocks real use of the affected capability. P1 requires correction before building or releasing the corresponding module. Each row gives the next acceptance check.

| Flow | Evidence and discrepancy | Acceptance check |
| --- | --- | --- |
| 01 · P0 Governance | Flow 01 owner visibility versus Flow 08 restricted CRM and Flow 05 HR privacy. No first-owner setup in the contract. | Bootstrap one owner, delegate administration and test developer access separately. |
| 02 · P1 HRMS | Workforce CRUD does not cover recruitment, shifts, leave, payroll, payslips or self-service. Flow 18 narrows the original HRMS scope. | An employee can see their payslip while an unrelated manager cannot. |
| 03 · P1 Franchise | FR-46 describes a pipeline. The reviewer endpoint is insufficient for applicant invitations, inspection, evidence correction and separate agreements. | A second site needs its own review, agreement and license. No assumed fee collection channel. |
| 04 · P0 Branch activation | Branch guide exposes an owner switcher. SQL licenses.branch is nullable. Onboarding and readiness are missing from the branch lifecycle. | Separate owner logins, one license per site, HQ activation and per-course assignment checks. |
| 05 · P0 Branch staff | FR-34 and work\_locations permit several centers. Branch employees have one active branch with several roles. | Prevent overlapping active branch assignments. Keep local roles customizable and isolated. |
| 06 · P1 Courses | modules and topics fix two levels. Delivery and fee choices need offering-level fields. | Publish a variable-depth edition, two branch prices and external recorded delivery without building an LMS. |
| 07 · P1 Discovery | Catalog endpoints do not cover wishlists or recommendations. | Browse without login, compare, use manual location fallback and suppress prices in every public response. |
| 08 · P0 CRM | FR-49 treats selected features as optional. Assignment alone does not implement accepted transfer or aggregate-only HQ monitoring. | A declined transfer leaves ownership intact. Direct application creates one linked lead. No branch notes appear in HQ analytics. |
| 09 · P0 Registration | Email-only LoginInput, thin RegisterStudentInput and required student number conflict with full signup and deferred numbering. | Verify email, enforce required guardian consent, save drafts and resolve shared-phone ambiguity. |
| 10 · P0 Admission | BR-01 remains pending despite branch authority. No seat holds, no-batch admission, bulk workflow or post-admission exit route. | Verify both paths above, waitlist adjustment history, automatic documents and retryable import rows. |
| 11 · P1 Fee status | fee\_records belongs to franchise agreements. No student fee-status correction chain. | Reverse a status with a reason. HQ receives counts only. Do not add checkout or derive balances from status. |
| 12 · P1 Timetables | CreateBatchInput has one teacherId. Scheduling lacks recurrence, approval, merge and split handling. | Reject overlapping rooms, teachers and students on generated and edited schedules. Retain prior sessions after regrouping. |
| 13 · P0 Teaching | FR-08, FR-15 and the review queue conflict with optional evidence and auto-accepted progress. | Report batch and learner coverage separately. A repeated topic counts once. Missing attachments do not block submission. |
| 14 · P1 Exams | roles.csv gives scheduleAttempt to a branch coordinator. Flow 14 assigns scheduling to HQ. | Deny branch scheduling, authorize marks entry separately, preserve absence and link a makeup attempt. |
| 15 · P0 Results | SubmitMarksInput accepts marks or absence. Add externally determined outcomes, release scheduling and re-evaluation history. | No visibility before release. Branch processes review, HQ publishes a revision and a passing result queues review once. |
| 16 · P0 Credentials | FR-13 treats public lookup as optional. Verification exposes status only. No full template and external artwork workflow. | Test both PDF paths, QR status, approved preview, lifetime validity and replacement. |
| 17 · P0 Transfer | roles.csv gives decisions to HQ operations despite a local owner exception. requestTransfer currently sits in the branch API. | Students initiate ordinary moves. Local manager or both branches plus HQ decide. Preserve course, mode and history. |
| 18 · P0 Employment exit | Membership revocation alone does not provide immediate session invalidation, mandatory handover and expiring personal access. | Revoke work access even with pending handover. Keep reassignment separate from access expiry. |
| 19 · P1 Monitoring | General reports omit scoring, map, comparative rankings and notices. | Branch sees its own rank and network average. Flags never suspend a branch automatically. |
| 20 · P0 Lifecycle | BR-02 automatically blocks expired centers. Flow 20 requires a manual HQ restriction. | Pass expiry and grace without permission changes. Test HQ restriction, closure relocation and continued learner access. |
| 21 · P1 CMS | CAT-07, FR-41 and decideRevision assume reordering, scheduling, independent publishing or restoration. | Fixed layouts, private staging, responsive media and direct HQ editor publication. Branch submissions still require HQ review. |
| 22 · P0 Support privacy | support\_messages links to enquiry receipts. No private case lifecycle. | Registered users reopen the same case. A complaint against a branch bypasses that branch. Test deadlines, escalation and restricted attachments without chat. |

## Page-by-page change list

- <mention url="https://app.notion.com/p/435334c15d1c80889cc8d789345e3d7b">0. Company Profile</mention> — Company context only. Confirm public claims independently before publication. Do not infer platform privileges from corporate titles.
- <mention url="https://app.notion.com/p/435334c15d1c801fa6fad0705f611aa2">1. Problem Analysis and Product Requirements</mention> — Historical context. Keep available and distinguish it from the current requirements in the project index.
- <mention url="https://app.notion.com/p/43b334c15d1c8170ab77f97501975450">1. Problem Analysis and Product Requirements — V4</mention> — Reconcile FR-06, 08, 10, 13, 15, 34, 41, 49, CAT-07 and BR-01/02. Replace resolved checklist items with acceptance tests.
- <mention url="https://app.notion.com/p/43b334c15d1c81aa9be8cc27339060af">2. System Architecture and Tech Stack Design — V4</mention> — Keep the modular monolith. Separate person, employee, account, grant and learner identifiers. Add enrollment, placement, hold and event boundaries. Retire the static-export assumption for the existing server action.
- <mention url="https://app.notion.com/p/43b334c15d1c81219e5dd4d3a11878c9">3. UX/UI Design & Prototyping</mention> — Prototype role-specific states, including no active batch, delayed biometrics, confidential complaints and blocked credentials.
- <mention url="https://app.notion.com/p/43b334c15d1c81f78022e38fa7dcd82f">3.1 Student Portal — Features, UX & Permissions</mention> — Add draft applications, guardian handling, awaiting batch, fee status, disputes and result review. Keep learning resources external.
- <mention url="https://app.notion.com/p/43b334c15d1c8120b377e495521fe98f">3.2 Branch Portal — Features, UX & Permissions</mention> — Remove the branch owner switcher. Separate biometric corrections from manual attendance and HQ examination scheduling.
- <mention url="https://app.notion.com/p/43b334c15d1c81a896edd9281d3da3d7">3.3 Head Office Portal — Features, UX & Permissions</mention> — Replace approval assumptions with the latest activation, publication and privacy rules. Limit branch CRM views and exports.
- <mention url="https://app.notion.com/p/43b334c15d1c81b7a141e7c69080263a">4. Database Design & Data Dictionary</mention> — Create additive migrations with backfill and restore tests. Extend the dictionary with ownership, keys, constraints and retention. Existing draft SQL is for a fresh database.
- <mention url="https://app.notion.com/p/43b334c15d1c8174b287c6ed1c76969a">5. Authorization, RBAC & Permission Matrix</mention> — Split responsibility from operation permission and field access. Correct scheduleAttempt, submitMarks, requestTransfer, decideTransfer, decideRevision and the certificate download exception.
- <mention url="https://app.notion.com/p/43b334c15d1c81a3a39cc2fb07cd6c39">6. Business Rules & State Machines</mention> — Model admission versus placement, exception-only progress review, result holds, manual restrictions, and cancellation or reopening explicitly.
- <mention url="https://app.notion.com/p/43b334c15d1c81cb81acc0a41126ad05">7. API Contracts & Integration Guide</mention> — Issue draft 4 with request and response fixtures, failure codes, permission tests and migration notes. Preserve draft 3 for the pilot.
- <mention url="https://app.notion.com/p/43b334c15d1c81df8c73f7040f75ce6d">8. Security, Authentication & Privacy</mention> — Add a data visibility matrix for minors, payroll, attendance events, public previews, escalation files and developer access. Define retention by data class.
- <mention url="https://app.notion.com/p/43b334c15d1c817f9be1dde896a0ffcb">9. Repository Structure & Coding Standards</mention> — Use the tested npm lockfile until a deliberate migration. Add CI checks for schema fixtures, role drift, database races and web states.
- <mention url="https://app.notion.com/p/43b334c15d1c8197b169ed0e34e3cb8e">10. Deployment, Infrastructure & Cost Controls</mention> — The current server action needs a runtime. Keep loopback-only demo credentials local. Budget for optional messaging, maps, translation, biometric devices, storage and worker capacity before enabling them.
- <mention url="https://app.notion.com/p/43b334c15d1c818285ffe66bea211abd">11. Testing & Quality Assurance</mention> — Retain the prior last-seat test. Add multi-batch, missing-batch, duplicate application, transfer, permission and privacy cases above.
- <mention url="https://app.notion.com/p/43b334c15d1c81ad9675e2bd010f4e37">12. Monitoring, Reliability & Disaster Recovery</mention> — Readiness and local restore counts are limited evidence. Add event age, device backlog, holds, publication lag and restore drills with independent backups.
- <mention url="https://app.notion.com/p/43b334c15d1c8110ae9bd975c45e1cb7">13. Implementation Roadmap & Release Gates</mention> — Re-sequence delivery around identity, admission integrity and per-module gates. Include HRMS and support scope before estimating. No release date follows from page completion.

## Decisions still needed

- <b>Owner and privacy</b> — Does the owner have a separate exception to restricted CRM notes? Which fields may appear publicly on certificates, including minor learners? Confirm number plus QR lookup. Distinguish permanent branch archival from retention of individual documents.
- <b>Finance</b> — Select the franchise collection channel. Choose branch-entered balance figures or status only. Confirm transfer clearance, accepted statuses and emergency exceptions.
- <b>Academic operations</b> — Set hold expiry, joining and correction windows, transfer limits, makeup attempt counting and evidence for delivered hours. Decide the device outage fallback.
- <b>Network and support</b> — Define closure review when the sending center is unavailable, reopening criteria, scoring weights, SLA timers and escalation owners. Select launch languages and translation provider.

## Recommended implementation sequence

1. <b>Product and architecture</b> — reconcile requirements and role decisions in place. Record approval of restricted fields. Keep the original draft and this audit for traceability.
2. <b>Backend and database</b> — implement scoped identities and the revised admissions model together. Run the cases above with two real database connections before accepting live records.
3. <b>API and UX</b> — align contract, permission matrix and portal states before generating clients. Test two branches, a student, a delegated employee and an HQ reviewer.
4. <b>Operations</b> — build idempotent job delivery, rehearse a separate-environment restore and validate performance on representative data. Current 5,000 sessions, 1,500 requests per second, 99.5% availability and four-hour recovery are targets only. The ₹0 starting budget applies to local development.<br /><b>Closure rule</b> — Associate every corrected item with a requirement, responsible role, contract operation or UI state, test evidence and reviewer. This audit itself changes no production behavior.

