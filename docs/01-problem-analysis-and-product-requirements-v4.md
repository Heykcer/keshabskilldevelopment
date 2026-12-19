# 1. Problem Analysis and Product Requirements — V4

<b>Keshab Skill Development Foundation · Draft for review · 19 December 2026</b><br />Source <mention url="https://app.notion.com/p/435334c15d1c801fa6fad0705f611aa2">1. Problem Analysis and Product Requirements</mention><br />V4 adds four portals, public content management and a shared CRM to the V3 workforce baseline. It revises the requirements for the first public release. The proposed policies below need Head Office approval. The original remains available for comparison.

## 1. Problem and product vision

Independent classroom records make it hard to launch branches quickly, compare teaching progress and establish whether students qualify for a certificate. A branch may report 80% completion while the available class records support only 60%. Head Office needs to see both figures and resolve the difference before issuing credentials.

Give branches one place to run physical classes. Give Head Office control of curriculum, verification and certification. Give students a continuous academic record across branches. The flat franchise fee stays separate from student headcount.

### Proposed measures of success

| Outcome | Pilot measurement |
| --- | --- |
| Branch launch | At least 90% of branches have staff, a course and a scheduled batch within 24 hours of receiving complete setup details. |
| Syllabus consistency | At least 90% of active batches are no more than five percentage points behind the planned cumulative coverage each week. Report missing plans separately. |
| Visibility | Show submitted and verified figures separately within five minutes of a saved update. |
| Timely reviews | Review 95% of submissions within two business days. Track overdue items by branch. |
| Student access | Publish 95% of approved results within 24 hours and issue 95% of approved certificates within 48 hours. |

## 2. Release scope

<b>Must have</b> — All functional requirements below except those marked Should. Basic attendance, topic logs, grading and correction workflows move into launch scope. Bulk issuance stays in scope pending a volume decision.<br /><b>Should have</b> — Guided transfer and makeup workflows, external certificate lookup, optional outbound reminders, exports, renewal alerts and authorized guardian updates. Until then, Head Office handles exceptions and verification inquiries manually using recorded decisions.<br /><b>Could have</b> — Campaign management, feedback surveys and comparative branch reports.<br /><b>Deferred</b> — Streaming, online exams, AI grading, proctoring, royalty calculations, full accounting and offline synchronization. Physical classrooms use a connected web application.

### Public homepage · Catalog rules

- <b>CAT-01</b> — Head Office publishes categories and courses independently. A course can appear in multiple categories. Show it once per result set. All prototype offerings are examples until confirmed.
- <b>CAT-02</b> — Editors choose featured course references and ordering. The catalog supplies current titles, descriptions, media, duration and eligibility. Hide unknown fields. Never infer availability from a feature placement.
- <b>CAT-03</b> — Display published offerings only. With no courses, show a general inquiry. With one, use a single feature. With many, provide filters, search and paginated results. Separate no matches from service errors and preserve selections on retry.
- <b>CAT-04</b> — Support center search by city, state or PIN code. Check active center offerings and open batches before accepting an application. If unavailable, offer a CRM inquiry with optional location.
- <b>CAT-05</b> — Assign distinct imagery and video to each prominent placement. Block duplicate media on the same homepage, including duplicates with different filenames. Exempt the official logo. Hide playback controls without approved footage.
- <b>CAT-06</b> — Head Office manages 20 homepage modules. Default order follows the visitor journey.
- <b>Discovery</b> — Announcement → Navigation → Hero → Trust and recognition → Explore by interest.
- <b>Courses and foundation</b> — Featured courses → About the foundation → Why choose Keshab → Our impact → Learning journey.
- <b>Student experience</b> — Classroom video → Student stories → Certificate verification → Center finder → Student life gallery.
- <b>Partnerships and next steps</b> — Partnerships → News and events → FAQ → Admission and counseling → Footer.
- <b>CAT-07</b> — Editors can reorder sections, toggle visibility, select independent assets, schedule notices and preview desktop and mobile revisions. Keep navigation and footer anchored. A publisher approves changes before release.
- <b>CAT-08</b> — Hide expired announcements, unverified affiliations, unapproved figures, stories without permission and empty editorial sections. Public certificate lookup requires an enabled verification service. Keep course inquiry available when no catalog entries are published.

## 3. Roles and responsibilities

| Role | Permitted actions | Boundary |
| --- | --- | --- |
| Head Office roles collectively | Manage branches, publish curriculum, review evidence, approve transfers, publish results and issue credentials | Record reasons for overrides and corrections |
| Franchise owner | Manage authorized centers, staff, batches and admissions | Cannot verify own academic submissions |
| Branch administrator | Process registrations and schedules under delegated permissions | No automatic owner or grading authority |
| Teacher | Record sessions, attendance, topics and marks for assigned batches | Cannot publish results or issue certificates |
| Student | Apply, correct permitted profile fields and access own published records | No edits to academic evidence or grades |
| Guardian, later | Receive authorized updates | No access without a recorded relationship and permission |

## 4. Operating workflow

```mermaid
flowchart TD
 A["HQ activates branch and publishes curriculum"] --> B["Owner schedules batch and assigns teacher"]
 B --> C["Student applies"]
 C --> D{"Admission and seat confirmed?"}
 D -->|No| E["Waitlist or return with reason"]
 D -->|Yes| F["Teacher records sessions and attendance"]
 F --> G["Submit evidence"]
 G --> H{"HQ verifies coverage?"}
 H -->|Correct| F
 H -->|Yes| I["Check completion"]
 F --> J["Teacher submits assessment marks"]
 J --> K["HQ reviews and publishes results"]
 K --> I
 I --> L{"All eligibility checks passed?"}
 L -->|No| M["Show unmet conditions"]
 M --> I
 L -->|Yes| N["HQ issues certificate"]
 N --> O["Student downloads credential"]
```

Assessment and teaching can overlap. Issuance requires verified completion and passing published results for every mandatory assessment.

## 5. Functional requirements

### Access, branches and admissions

- <b>FR-01</b> — Students register with verified credentials. Invite staff, support login and recovery, limit attempts and revoke sessions after password resets or deactivation.
- <b>FR-02</b> — Enforce the role matrix on every operation, including file downloads and exports. Restrict teachers to assigned batches.
- <b>FR-03</b> — Head Office manages partner, branch and flat-fee license records. Track active, paused and expired status with effective dates.
- <b>FR-04</b> — Owners assign rooms, courses, teachers, schedules and capacity. Prevent conflicting room and teacher bookings.
- <b>FR-05</b> — Students browse published courses at active centers and submit a trackable application. Repeated submissions must return the existing application when appropriate.
- <b>FR-06</b> — Under the proposed branch-led pilot policy, authorized branch staff confirm admission and allocate a seat in one transaction. Show the outcome to the student and Head Office.

### Teaching and assessment

- <b>FR-07</b> — Head Office publishes ordered modules and topics. Enrolled students and branches see the assigned edition.
- <b>FR-08</b> — Show submitted and verified coverage separately. Flag unsupported jumps and retain reviewer decisions.
- <b>FR-09</b> — Owners approve local moves. Head Office approves cross-branch transfers. Preserve the student ID, effective dates, prior grades and topic mappings. Guided self-service is Should.
- <b>FR-10</b> — Head Office sets exam dates and permitted branch windows. Record scheduled, rescheduled, absent pending makeup and completed attempts. Require approval outside the window.

### Certificates

- <b>FR-11</b> — Only Head Office may issue a credential after the eligibility checks in section 6. Students can download their own issued copies.
- <b>FR-12</b> — Preview eligible and excluded students with reasons. Queue bulk issuance, recheck eligibility at execution and report item-level outcomes. Retry failures without duplicating successful awards.
- <b>FR-13</b> — Assign a unique verification code and support internal status checks. External lookup is Should and must reveal only approved fields.

### Classroom evidence and oversight

- <b>FR-14</b> — Mark attendance per conducted session. Record corrections with the actor, time and reason.
- <b>FR-15</b> — Record session date, instructor, topics and cancellations. Require evidence for claimed coverage.
- <b>FR-16</b> — Reassign active batches and pending work when a teacher leaves. Keep original authorship intact.
- <b>FR-17</b> — Maintain a calendar of sessions, holidays, assessment windows and expected cumulative coverage.
- <b>FR-18</b> — Teachers submit marks against configured maximums and passing rules. Record absence separately from a zero score.
- <b>FR-19</b> — Head Office reviews and publishes results. Corrections create a reviewed revision and trigger an eligibility recheck.
- <b>FR-20</b> — Provide a review queue by branch, age and status. Return incomplete evidence with actionable reasons.
- <b>FR-21</b> — Show active enrollments, attendance, schedule variance, results and overdue reviews within each user's scope.
- <b>FR-22</b> — Pin each batch to a published curriculum version. Require an approved topic mapping before migration.
- <b>FR-23</b> — Revoke or replace a credential with a recorded reason. Keep previous codes linked to their historical status.
- <b>FR-24 · Should</b> — Track renewal reminders, grace periods and renewal history.
- <b>FR-25 · Should</b> — Send event-based notices for exams, review decisions and publication. Track failed deliveries.
- <b>FR-26</b> — Review identity corrections and duplicate profiles before merging. Preserve references to prior academic records.
- <b>FR-27 · Should</b> — Give authorized reviewers a searchable audit history. Audit recording remains mandatory.
- <b>FR-28 · Should</b> — Export scoped rosters, progress and result reports with filters and generation date.
- <b>FR-29 · Should</b> — Send guardian updates only after authorization and stop them when access is withdrawn.
- <b>FR-30</b> — Preserve withdrawal history. Re-enrollment creates a new enrollment under the existing student.

### Employee and branch management · V3

<b>Launch scope</b> — FR-31 through FR-38. Job titles below illustrate possible assignments. Confirm actual staff and responsibilities with management before sending invitations.

| Example job | Day-to-day work | Access boundary |
| --- | --- | --- |
| Operations coordinator | Open centers, monitor capacity and resolve staffing gaps | Assigned centers only |
| People administrator | Maintain employee records, reporting lines and joining dates | No academic approvals |
| Academic coordinator | Publish curriculum and review coverage | Cannot approve own submissions |
| Exam controller | Review results and publish authorized revisions | Certificate issuance requires a separate grant |
| Credential officer | Check eligibility and issue approved awards | Cannot alter marks |
| Branch manager | Schedule local staff and classes | No other branch or HQ privileges |

Start with actual duties. One person can cover several duties. If a second reviewer is unavailable, leave the decision pending and escalate to another authorized reviewer.

- <b>FR-31</b> — Create, rename and retire departments and designations. Preserve historical assignments. Titles confer no access.
- <b>FR-32</b> — Maintain a searchable employee directory with employee number, name, work contact, employer, start date, status and optional account. Distinguish foundation employees from franchise personnel.
- <b>FR-33</b> — Assign an effective-dated manager, department and title. Reject self-reporting and circular reporting lines.
- <b>FR-34</b> — Assign HQ or one or more named branches with start and optional end dates. Show each center’s responsible manager, active staff and uncovered sessions.
- <b>FR-35</b> — Configure roles from an approved permission list. Show the combined permissions by branch before activating access. Block self-grants and grants beyond delegated authority.
- <b>FR-36</b> — Check for existing employees, save a draft, review assignments and optionally invite the employee. Track invitation expiration separately from employment.
- <b>FR-37</b> — Preview transfers, promotions and temporary cover. End prior access at the effective time and flag duties needing reassignment.
- <b>FR-38</b> — Suspend or end access immediately, revoke sessions and pending invitations, and route outstanding work for reassignment without losing authorship.

<b>Later releases</b> — Employee attendance, leave and document storage are Should. Task management is Could. Payroll, recruitment and appraisals are deferred. Student attendance remains mandatory.

### Four portals and acquisition · V4

| Portal | Intended users | Primary outcome |
| --- | --- | --- |
| Public website | Visitors, prospective students and partners | Discover services, find a center, inquire or apply |
| Student | Applicants and enrolled learners | Track applications and continue into the existing academic journey |
| Branch | Owner, administrator, counselor and teaching staff | Work assigned student inquiries and run the center |
| Head Office | Authorized employees across departments | Govern the network, publish content and operate both pipelines |

The CRM sits inside Branch and Head Office. A contact can have separate student and franchise interests. A shared phone number alone is insufficient evidence to combine two people.

- <b>FR-39</b> — Publish Home, About, Services, Courses, Centers, Admissions, Franchise, Contact, notices and policy pages. Show confirmed course and center facts from the academic catalog. Hide empty sections.
- <b>FR-40</b> — Send authenticated users to their authorized workspace. Show a selector for multiple memberships. Keep student self-service distinct from staff views.
- <b>FR-41</b> — HQ editors draft pages, manage media and preview revisions. An authorized publisher reviews, returns with a reason, publishes or restores a prior revision. Retain publication history.
- <b>FR-42</b> — Accept student inquiries, franchise interest and general messages separately. Capture only relevant fields, source, contact preference and notice acknowledgement. General messages go to support. Return a reference after durable receipt.
- <b>FR-43</b> — Record walk-ins, phone calls and referrals. Flag possible duplicate contacts for human review. Preserve independent interests, owners and activity histories.
- <b>FR-44</b> — Route student leads to an active preferred branch or the HQ queue. Managers assign counselors. Transfer requests require HQ approval. Franchise leads stay with HQ.
- <b>FR-45</b> — Track student leads through New → Contacted → Counseling → Interested → Application → Admitted. Permit direct applications without compulsory counseling. Link existing student records after identity checks. Only confirmed enrollment counts as admission.
- <b>FR-46</b> — Track franchise inquiries through Discussion → Qualification → Documents → Location review → Management decision → Agreement and fee confirmation → Onboarding → Active. Record rejection reasons. Approval alone cannot activate a branch.
- <b>FR-47</b> — Show contact history, notes, tasks, next action, due time and an in-app reminder queue. Allow defer with a date, close with a reason and audited reopening. Respect channel opt-outs.
- <b>FR-48</b> — Show scoped counts by stage, source, owner, overdue follow-ups and confirmed conversions. Branch users see their own permitted student leads only.
- <b>FR-49 · Should</b> — Add Kanban, configurable escalation rules, transparent scoring and approved email or WhatsApp integrations. Keep manual queues available. Defer AI scoring and automated counseling.

## 6. Proposed business rules

- <b>BR-09</b> — A retry reuses the same receipt. A new course interest may create another lead for a reviewed contact. Do not expose HQ-only notes through that shared contact.
- <b>BR-10</b> — Count one conversion per lead and business outcome. Report student and franchise cohorts separately. Divide distinct converted leads by all eligible leads created in the selected period, excluding confirmed duplicates and test records. Show the observation date and display unavailable for an empty cohort.
- <b>BR-11</b> — Only a published revision is public. Unpublishing removes discovery links. A paused center cannot receive new applications, even through a saved link.

```mermaid
stateDiagram-v2
 [*] --> Draft
 Draft --> Submitted
 Submitted --> UnderReview
 UnderReview --> ChangesRequested
 ChangesRequested --> Submitted
 UnderReview --> Verified
 UnderReview --> Rejected
 Verified --> Reopened
 Reopened --> UnderReview
```

- <b>BR-01</b> — Pending HQ approval, keep admission disabled outside synthetic tests. The proposed policy allows authorized branches to activate admissions and Head Office to review exceptions. A pending application does not count as active enrollment.
- <b>BR-02</b> — Paused or expired centers cannot accept new registrations or request new awards. Preserve existing student access to published records. Route pending awards and branch closures to Head Office.
- <b>BR-03</b> — Count distinct completed required topics once per curriculum version. Calculate verified coverage using only approved evidence. Subtract planned coverage from actual coverage to show schedule variance in percentage points.
- <b>BR-04</b> — Divide attended sessions by eligible conducted sessions during enrollment. Exclude cancelled sessions. Show unavailable when the denominator is zero.
- <b>BR-05</b> — Require recorded completion, mandatory topics, applicable attendance threshold, passing published results, Head Office verification and clearance of relevant holds. Missing policy settings block automatic approval.
- <b>BR-06</b> — Permit one valid credential per enrollment and award type. Reopening evidence flags affected credentials for review. Revocation requires an explicit decision.
- <b>BR-07</b> — A transfer closes the previous placement when the new one starts. Share only approved academic history with the receiving branch. Flag unmapped topics for review.
- <b>BR-08</b> — Record every makeup as a linked attempt. Configure the allowed attempt count and which result counts before opening registration.

## 7. Non-functional requirements

<b>Budget and release boundary</b> — Start development at ₹0 additional infrastructure cost on existing hardware. A free hosted demo is optional and uses synthetic data within quotas. No paid upgrade without approval. Keep production scalability, security, redundancy, recovery and performance targets below as acceptance criteria. The pilot does not establish production readiness.<br /><b>Failure tolerance</b> — Before production, verify that a single application replica failure leaves healthy capacity, database failover preserves committed business records within the agreed recovery objective, worker replay creates no duplicate award, and a backup can be restored independently. Record test results and owners in Architecture V4.

The following targets carry forward the original engineering baseline for validation. The proposed read limit is 400 ms. Confirm workload, budget and recovery targets before committing to infrastructure.

### 1. Security & Data Integrity (NFR-SEC)

- NFR-SEC-01 (Password & Token Security): Hash passwords with Argon2id (unique per-user salt) and store password-reset/verification tokens only as SHA-256 hashes. Never expose secrets, tokens, or raw credentials in logs or responses.
- NFR-SEC-02 (Session & Abuse Protection): Use short-lived access tokens (≤ 15 min) with rotating HttpOnly, Secure, SameSite refresh tokens (revoking token families on reuse detection), plus Token Bucket / Sliding Window rate limiting on auth, registration, and certificate lookup routes.
- NFR-SEC-03 (Encryption in Transit & At Rest): Require TLS 1.2+ for all traffic and AES-256 encryption at rest for database records and generated certificate files.
- NFR-SEC-04 (Audit Trails & Certificate Tamper Protection): Maintain append-only audit logs (actorId, role, franchiseId, action, targetId, timestamp) for franchise status changes, admission updates, progress verifications, branch transfers, and certificate issuance. Issue each certificate a unique 128-bit CSPRNG verification ID with a SHA-256 integrity check.

### 2. Multi-Tenant Isolation & Authorization (NFR-MTI)

- NFR-MTI-01 (Mandatory Branch Scoping): Scope all branch-level records (Batch, Staff, Registration, ProgressLog, ExamRecord) by franchiseId and branchId and enforce authorized branch membership within the franchise on Franchise Owner/staff queries so branches cannot read or alter another branch's records.
- NFR-MTI-02 (Strict Role Enforcement): Enforce deny-by-default RBAC so only HQ staff with the relevant explicit permission can manage master courses/curriculum (FR-07), mark progress VERIFIED (FR-08), approve cross-franchise transfers (FR-09), and issue single or bulk certificates (FR-11, FR-12).
- NFR-MTI-03 (Unified Student Identity): Keep one globally unique studentId per student across batch moves and franchise transfers (FR-09), preserving academic/exam/certificate history without duplicating profiles.

### 3. Peak Traffic, Scalability & Performance (NFR-PERF)

- NFR-PERF-01 (5,000 Concurrent Users): Support 5,000 concurrent active users and burst traffic up to 1,500 requests per second (RPS) with a less than 0.5% error rate during peak events (exam date releases, admission rushes, certificate rollouts).
- NFR-PERF-02 (Response Time & Mobile Responsiveness): Keep P95 read latency ≤ 400 ms, P95 write latency ≤ 500 ms, and First Contentful Paint (FCP) ≤ 1.8 s on standard 4G connections for students and classroom faculty.
- NFR-PERF-03 (Stateless Scaling, Caching & Pooling): Keep application nodes stateless behind a load balancer with horizontal auto-scaling, cache read-heavy catalogs/schedules in Redis (with invalidation on updates) and public static assets on a CDN with private, authorized delivery for certificate PDFs, enforce database connection pooling + pagination + compound indexes, and verify with k6 load tests.
- NFR-PERF-04 (Non-Blocking Bulk Certificates): Enqueue bulk certificate jobs (FR-12) in under 1 second (202 Accepted) and process at least 100 certificates per minute asynchronously via background workers.

### 4. Reliability, Concurrency & Recovery (NFR-REL)

- NFR-REL-01 (Availability): Target 99.5% monthly uptime across Student, Franchise, and Head Office portals.
- NFR-REL-02 (Race-Condition Safety): Use atomic transactions/locks for batch seat checks and admission confirmations (FR-06) and request-specific idempotency keys for registrations (FR-05) and bulk certificate jobs (FR-12) to prevent duplicate records or over-capacity batches.
- NFR-REL-03 (Retries, Backups & Disaster Recovery): Retry transient background worker failures with exponential backoff (up to 3 attempts), maintain automated backups/snapshots with RPO ≤ 24 hours (or ≤ 1 hour with point-in-time recovery) and RTO ≤ 4 hours, and keep versioned backups of issued certificate PDFs.

### 5. Future Online & Hybrid Course Readiness (NFR-EXT)

- NFR-EXT-01 (Delivery-Mode Agnostic Schema): Include deliveryMode (OFFLINE, ONLINE, HYBRID) on courses, batches, and exams from V1, keeping physical room/branch fields optional or decoupled so online/hybrid courses require no core schema rewrite.
- NFR-EXT-02 (Extensible Content & Eligibility Hooks): Reference learning materials/assets via storage URLs/IDs rather than local disk, and drive progress (FR-08) and certificate eligibility (FR-11) through standard module/exam completion events that future online lessons or quizzes can feed directly.

### Additional launch checks

- <b>NFR-UX-01</b> — Test keyboard access, screen-reader labels, error messages and mobile layouts for admission, attendance and downloads against WCAG 2.2 AA.
- <b>NFR-OPS-01</b> — Monitor review backlogs, failed jobs, error rates and latency. Demonstrate a backup restore before launch.
- <b>NFR-PRIV-01</b> — Approve data retention, guardian access and public verification fields before enabling the corresponding processing. Require MFA for privileged accounts.

## 8. Pilot acceptance tests

| Test | Expected outcome | Coverage |
| --- | --- | --- |
| Two applicants claim the last seat | One receives the seat. The other receives a clear capacity outcome. | FR-05–06 |
| Teacher opens an unrelated batch | Access is denied and no student data is returned. | FR-02, 16 |
| Branch claims 80% but only 60% is verified | Dashboard shows both numbers. Unsupported claims enter review. | FR-08, 20–21 |
| One of five sessions is cancelled and three are attended | Attendance shows 75%. | FR-14–15 |
| A new curriculum is published | Existing batches keep their original version. | FR-07, 22 |
| A student misses an exam | Absence is visible. No passing result or certificate is created. | FR-10–11, 18–19 |
| A student transfers and later repeats a course | Identity stays stable. Placements and enrollments retain separate histories. | FR-09, 30 |
| A bulk job retries after partial failure | Successful awards remain unique. Failed items show reasons. | FR-11–12 |
| A certificate is replaced | The old code shows replaced. Only the new code returns valid. | FR-13, 23 |
| A branch is paused | New applications stop. Students retain their issued records. | FR-03, 11 |

### Workforce acceptance tests

- A coordinator covers two centers. Removing one assignment removes access there while preserving the other.
- A title change leaves permissions unchanged. A manager cycle and a self-grant both fail.
- A suspended teacher loses access immediately even if replacement teaching is still pending. Prior attendance retains the author.
- A branch owner can manage local assignments but cannot see another employer’s personnel details or grant HQ authority.

### Portal and CRM acceptance tests

- Submit twice after a timeout. Expect one inquiry reference and one routing task.
- Choose an unavailable center. HQ receives the inquiry and no seat is promised.
- Use one contact for both pipelines. A branch counselor sees only the permitted student interest.
- Confirm admission twice. Expect one enrollment and one conversion. A full batch leaves the application open.
- Approve a franchise with fee confirmation pending. Activation stays blocked.
- Return a CMS revision. Public visitors still see the last published version. Restore it after a later release and confirm the history remains.

## 9. Decisions before sign-off

<b>Admission release gate</b> — FR-06 and BR-01 describe a proposal. If HQ requires a second approval, record the decision separately and recheck capacity at final admission. A CRM conversion, an application approval and a seat allocation are separate events. No live activation until the responsible approver records the policy.

- [ ] Confirm publishing authority, lead ownership, communication channels, retention and escalation intervals. Confirm which agreement and fee evidence permits activation.
- [ ] Confirm the staff roster, employer per person, reporting lines, access approvers and backup reviewer. Decide which partner staff details HQ may view.
- [ ] Confirm whether one partner may operate multiple branches and whether licensing applies per branch or partner.
- [ ] Approve branch-led admission or require Head Office approval before activation.
- [ ] Set attendance, pass marks, makeup rules and review deadlines per course.
- [ ] Decide who collects student fees and whether payment status affects eligibility.
- [ ] Confirm bulk issuance volumes, guardian communications and public lookup timing.
- [ ] Validate pilot branches, students, peak demand, connectivity, hosting budget and recovery objectives.
- [ ] Approve retention periods, closure procedures and responsibility for appeals.

<b>Approval status</b> — Pending review by Head Office and the delivery team.

