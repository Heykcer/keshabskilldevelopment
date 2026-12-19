# 1. Problem Analysis and Product Requirements

---

### Problem Statement

When an educational institute expands into new regions through offline franchises using a flat franchise fee model, running separate classrooms without a shared system makes it hard to keep teaching quality, syllabus progress, and student records consistent across branches. New centers take too long to set up, the head office cannot easily see how classes and tests are running on the ground, and students or parents get an uneven experience depending on the branch.

### Product Vision

To give a growing education brand and its regional franchise partners one simple, reliable workspace where offline classrooms run smoothly under a shared standard today—and online or hybrid courses can plug in effortlessly tomorrow.

### Product Outcomes

- <b>Faster Branch Launch:</b> New franchise partners can set up their branch workspace, staff roles, and course schedules in under 24 hours instead of weeks.
- <b>Consistent Classroom & Syllabus Quality:</b> At least 85–90% of offline batches stay on schedule with the head office's master syllabus and test calendar.
- <b>Clear Visibility Without Heavy Audits:</b> The head office can see active batches, attendance, test results, and branch compliance in one place without chasing manual reports.
- <b>Better Trust for Students & Parents:</b> Students and parents receive clear attendance updates, exam scores, and official brand certificates regardless of which center they join.
- <b>Easy Move Into Online Courses Later:</b> When the institute introduces online or recorded courses in a future phase, existing centers and students can use them smoothly without rebuilding the core system.

---

### Role Capabilities at a Glance

#### Head Office Admin

- <b>Franchise & Student Visibility:</b> View every franchise branch and drill down into every student enrolled under each franchise.
- <b>Course & Curriculum Control:</b> Create courses, build the master curriculum, and keep syllabus standards uniform across all centers.
- <b>Exams & Certificates:</b> Create exams and issue official certificates for individual students.
- <b>Progress Tracking:</b> Track overall progress across the Head Office, individual franchises, and individual students.
- <b>Verification Authority:</b> Verify and approve franchise data, progress, and records.

#### Franchise Owner

- <b>Team & Student Monitoring:</b> Monitor students enrolled under their franchise, along with local teachers and staff.
- <b>Curriculum & Progress Visibility:</b> View the official curriculum and track progress for each student and for their own franchise branch.
- <b>Head Office Verification:</b> Submit key branch records and progress updates so they are verified by the Head Office.

#### Student

- <b>Course Registration:</b> Browse and register for a course through a franchise center near them.
- <b>Progress & Schedule Tracking:</b> Track their own learning progress, upcoming exam dates, and earned certificates.

### 2. What Needs Head Office Verification?

Head Office verification acts as the quality and trust bridge across branches:

- <b>New Franchise & Staff/Student Records:</b> Confirming active franchise branches and verified student enrollments under each center.
- <b>Curriculum & Batch Progress:</b> Checking that franchise batches and students are progressing against the Head Office's master curriculum.
- <b>Exam Eligibility & Certificates:</b> Verifying student completion before issuing official certificates tied to the brand.

<h3>
3\. End-to-End Flow 
</h3>

1. <b>Setup:</b> Head Office creates courses, curriculum, and exams, and manages each franchise.
2. <b>Local Enrollment:</b> A student picks a nearby franchise, registers for a course, and appears under that franchise (and visible to Head Office).
3. <b>Delivery & Monitoring:</b> Franchise owners monitor their students, teachers, and staff while tracking curriculum progress—subject to Head Office verification.
4. <b>Exams & Certificates:</b> Students check exam dates, complete assessments, track progress, and receive certificates created/approved through the Head Office.

---

# Key EDGE CASES:

### 1. Unverified Branch Progress

- <b>Edge Case:</b> A franchise owner or teacher marks 80% of a course syllabus or student milestones as "completed," but Head Office has not yet verified the records—or classes were held without logged attendance or actual coverage.
- <b>Verification Rule:</b>
  - Separate progress into two clear states: <b>Submitted / Pending Verification</b> and <b>Verified by Head Office</b>.
  - Head Office progress roll-ups and franchise quality scores should clearly distinguish verified progress from unverified submissions.
  - Flag batches where progress claims jump suddenly without matching class logs or test scores for Head Office review.

### 2. Student Batch Changes & Franchise Transfers

- <b>Edge Case:</b> A student switches from a morning offline batch to an evening batch at the same center, or moves to another franchise branch mid-course—and later introduces online or hybrid courses.
- <b>Verification Rule:</b>
  - Keep one single <b>Student Record</b> across batch or branch changes so progress history, attendance, and exam records are not duplicated or lost.
  - Require <b>Franchise Owner approval</b> for intra-branch batch changes and <b>Head Office verification</b> when a student transfers between two different franchise branches.
  - Carry forward completed curriculum modules and past exam scores automatically; mark any overlapping or skipped topics clearly for teachers to review.

### 3. Exam Dates, Rescheduling & Missed Exams

- <b>Edge Case:</b> A franchise reschedules an offline exam due to a local holiday, power/facility issue, or student illness—or a student misses the exam date.
- <b>Verification Rule:</b>
  - Distinguish <b>Head Office Master Exam Dates</b> from <b>Branch Exam Windows/Schedules</b>.
  - Allow franchise owners to request a date change only within an approved window (or require <b>Head Office approval</b> if moved past a set deadline).
  - Mark missed exams clearly (<code>Absent / Pending Makeup</code>) rather than silently dropping the student from results, and define a simple rule for makeup exams or re-attempts.

### 4. Certificate Issuance & Eligibility

- <b>Edge Case:</b> A student finishes classes at a franchise center and requests a certificate before exam results are entered, before minimum syllabus/attendance criteria are met, or while the franchise branch has unverified records or compliance holds.
- <b>Verification Rule:</b>
  - Only <b>Head Office Admin</b> can issue official brand certificates (or approve certificates generated after eligibility checks).
  - Require all three checks before issuing a certificate:
    1. Student enrollment and course completion are recorded.
    2. Required exams/assessments are completed and graded.
    3. <b>Head Office verification</b> is complete for the student's completion/eligibility (and any required branch status checks pass).
  - Give every issued certificate a unique ID so students, employers, or Head Office can verify authenticity later.

### 5. Student Registration, Dropouts & Fee/Enrollment Mismatches

- <b>Edge Case:</b> A student registers at a nearby franchise, drops out early, or is listed by a franchise while still awaiting Head Office confirmation.
- <b>Verification Rule:</b>
  - Track clear enrollment statuses: <code>Pending Verification</code>, <code>Active</code>, <code>Transferred</code>, <code>Dropped Out</code>, and <code>Completed</code>.
  - Do not count dropped-out students as active learners for new exams or certificates; archive their progress history cleanly in case they re-enroll later.
  - Because the institute charges a <b>flat franchise fee</b> rather than per-student royalties, keep student registration tied to <b>course/batch allocation and certificate eligibility</b> rather than creating billing friction over every headcount change.

### 6. Staff, Teachers & Franchise Status Changes

- <b>Edge Case:</b> A local teacher leaves a franchise mid-course, a staff account is deactivated, or a franchise license is paused/under review.
- <b>Verification Rule:</b>
  - Reassign active batches and pending logs to another teacher at that franchise instead of deleting historical attendance or progress entries.
  - If a franchise is flagged or paused by Head Office, block new student registrations and new certificate requests until Head Office resolves and verifies the status, while keeping read-only access where needed so existing students aren't locked out blindly.

### 7. Future Online / Hybrid Course Readiness

- <b>Edge Case:</b> A student later joins an online or hybrid module alongside their offline course, or takes an online assessment while enrolled through a physical franchise.
- <b>Verification Rule:</b>
  - Tie every student, course, exam, and certificate to the <b>same central Student ID and Course ID</b> from day one, regardless of whether a module or exam happens offline or online later.

---

# Features Scope:

<toggle heading="h2">
<b>M — Must Have (Core V1 Launch)</b>

<br /><i>The platform cannot launch its core workflow without these.</i><br />• <b>Accounts & Role Access:</b> Separate login and permissions for <b>Head Office Admin</b>, <b>Franchise Owner</b>, <b>Branch Teacher</b>, and <b>Student</b> so each role sees only what they are allowed to manage.<br />• <b>Franchise & Branch Management:</b> Head Office can create, activate, pause, or view each franchise branch; Franchise Owners can manage their own center details, local staff/teachers, and classroom batches.<br />• <b>Courses & Master Curriculum:</b> Head Office can create courses and build the official syllabus/curriculum; Franchise Owners and Students can view the assigned curriculum.<br />• <b>Student Registration via Franchise:</b> Students can register for a course through a nearby franchise branch and appear under that branch's roster as well as Head Office's view.<br />• <b>Progress Tracking & Head Office Verification:</b> Franchise Owners/Teachers can log student and batch progress, with a clear <b>Pending Verification</b> vs. <b>Verified by Head Office</b> status so Head Office can view progress across Head Office, each franchise, and each student.<br />• <b>Exams & Exam Dates:</b> Head Office can create exams and set official exam dates; Students can view their upcoming exam dates and results.<br />• <b>Official Certificate Issuance:</b> Head Office can issue official certificates for eligible students after verification, and Students can view/download their issued certificates.
</toggle>

<toggle heading="h2">
S — Should Have (Important Soon After Launch)

<i>High-value workflows that improve daily speed—users can use a manual workaround for a short time if delayed.</i>   <br />• <b>Classroom Attendance & Topic Check-Ins:</b> Quick offline batch attendance marking and per-class syllabus topic logging by teachers, rolled up into branch and student progress.<br />• <b>Batch Change & Transfer Workflows:</b> Guided flow to move a student between batches within a branch (Franchise Owner approval) or transfer between franchises (Head Office verification) while keeping one unified student history.<br />• <b>Missed Exam & Reschedule Handling:</b> Clear status tracking for rescheduled exam windows and absent/makeup exam flags instead of manual notes.<br />• <b>Certificate Verification Lookup:</b> A simple certificate ID check so students or institutes can confirm a certificate is genuine.
</toggle>

<toggle heading="h2">
C — Could Have (Nice-to-Have Extras)

<i>Helpful polish that can be dropped first if timeline gets tight.</i>

- <b>Automated Reminders & Alerts:</b> In-app or email/SMS reminders for upcoming exam dates, pending Head Office verifications, or low student attendance.
- <b>Exportable Reports & Summaries:</b> One-click CSV/PDF export of branch rosters, exam schedules, and progress summaries for Head Office or Franchise Owners.
- <b>Inquiry / Walk-In Notes:</b> Simple tracking of prospective students who visited a franchise before registering.
</toggle>

<toggle heading="h2">
W — (This Time / Future Phases)

<i>Deliberately out of scope for V1 so your 3-person team stays focused.</i>   <br />• <b>Live Video Classes, Recorded Streaming & Online Course Player:</b> Deferred to a later release when online courses are introduced (though the data model should keep course/student records ready for online modules later).<br />• <b>Per-Student Royalty & Fee-Split Billing Engine:</b> Not needed in V1 since the institute charges a flat franchise fee rather than charging per student or taking a share of student fees.<br />• <b>AI Grading, Proctoring, or Predictive Analytics:</b> Deferred to future versions.
</toggle>

---

# FLOWCHART:

<toggle heading="h2">
USER JOURNEY

```mermaid
flowchart TD
    subgraph Student["Student Journey"]
        S1["Browse Courses & Pick Nearby Franchise"]
        S2["Submit Registration in Portal"]
        S3["Check Status, Exam Dates & Progress"]
        S4["View & Download Certificate"]
    end

    subgraph Franchise["Franchise Owner / Staff Journey"]
        F1["View Incoming Registration"]
        F2["Update Admission & Assign Offline Batch"]
        F3["Track Students, Staff & Syllabus Progress"]
        F4["Submit Progress for Verification"]
    end

    subgraph HQ["Head Office Admin Journey"]
        H1["Create Courses, Curriculum & Exams"]
        H2["View Franchises & All Enrolled Students"]
        H3["Verify Progress & Completion"]
        H4["Issue Official Certificate"]
    end

    H1 --> S1
    S1 --> S2 --> F1
    F1 --> F2 --> S3
    F2 --> F3 --> F4 --> H3
    H2 -.->|"Monitors all branches & students"| F3
    H3 -->|"Verified"| H4 --> S4
    H3 -.->|"Pending / Needs Fix"| F4
```
</toggle>

<toggle heading="h2">
SYSTEM and DATA workflow

```mermaid
flowchart LR
    subgraph Portals["User Portals (Role-Based)"]
        HQP["Head Office Portal"]
        FRP["Franchise Portal"]
        STP["Student Portal"]
    end

    subgraph Core["Core Platform Services"]
        AUTH["Auth & Role Access<br/>(HQ / Franchise / Student)"]
        BR["Franchise & Staff Manager<br/>(Flat Fee License & Batches)"]
        REG["Registration & Admission Engine<br/>(Student Request -> Branch Update)"]
        CUR["Course, Curriculum & Exam Hub<br/>(Offline-First, Future Online Ready)"]
        VER["Verification & Certificate Service<br/>(HQ Approval & Certificate ID)"]
    end

    subgraph Store["Central Data & Records"]
        DB[("Central Database<br/>Franchises, Students, Courses,<br/>Progress, Exams, Certificates")]
    end

    HQP --> AUTH
    FRP --> AUTH
    STP --> AUTH

    AUTH --> BR
    AUTH --> REG
    AUTH --> CUR
    AUTH --> VER

    BR <--> DB
    REG <--> DB
    CUR <--> DB
    VER <--> DB
```
</toggle>

---

<toggle heading="h1">
Functional Requirements

### 1. Identity, Authentication & Access Control

- <b>FR-01 — Registration, Login & Session Management:</b> Users register, log in, refresh sessions, and reset passwords with verified credentials, rate-limited login attempts, and revoked sessions on password reset.
- <b>FR-02 — Role-Based & Branch-Scoped Access:</b> Enforce distinct access across <b>Head Office Admin</b>, <b>Franchise Owner</b>, <b>Branch Teacher/Staff</b>, and <b>Student</b>. Head Office views all franchises and students; Franchise Owners only view/manage their own branch's students, staff, and batches; Students only view/manage their own registrations, progress, exams, and certificates.

### 2. Franchise & Branch Management (Flat Franchise Fee)

- <b>FR-03 — Franchise Provisioning & Status Control:</b> Head Office Admin creates franchise branches, records flat franchise license status (<code>ACTIVE</code>, <code>PAUSED</code>, <code>EXPIRED</code>), and views/manages every franchise and the students enrolled under each.
- <b>FR-04 — Local Staff & Offline Batch Setup:</b> Franchise Owners manage local teachers/staff and configure offline batches (schedule, room, capacity, assigned course), with course/batch records structured to support future online/hybrid delivery without schema rewrites.

### 3. Student Portal Registration & Franchise Admission Updates

- <b>FR-05 — Student Course Registration:</b> Students browse published courses, choose a nearby franchise branch in the portal, and submit a registration without creating duplicate student accounts.
- <b>FR-06 — Franchise Admission Updates:</b> Franchise Owners (or authorized branch staff) view incoming registrations for their center, update admission status (confirm/activate, assign batch, update local admission details), and keep both the Student portal and Head Office view synchronized.

### 4. Curriculum, Progress Tracking & Head Office Verification

- <b>FR-07 — Master Courses & Curriculum:</b> Head Office Admin creates courses and ordered curriculum modules/topics; Franchise Owners and enrolled Students view the official curriculum while Head Office retains authoring control.
- <b>FR-08 — Progress Monitoring & Two-Stage Verification:</b> Franchise Owners/staff/teachers log student and batch progress; progress records clearly distinguish <b>Pending Verification</b> from <b>Verified by Head Office</b>, allowing Head Office to track progress across Head Office, each franchise, and each student.

### 5. Batch Changes, Franchise Transfers & Exams

- <b>FR-09 — Batch Moves & Franchise Transfers:</b> Maintain one unified student profile across batch changes within a franchise (Franchise Owner update) and transfers across franchises (Head Office verification).
- <b>FR-10 — Exams, Schedules & Attendance/Makeup Status:</b> Head Office Admin creates exams and sets exam dates; Students view upcoming exam dates and results; missed or rescheduled exams record clear statuses (<code>SCHEDULED</code>, <code>COMPLETED</code>, <code>ABSENT_PENDING_MAKEUP</code>, <code>RESCHEDULED</code>).

### 6. Single & Bulk Certificate Generation + Verification

- <b>FR-11 — Eligibility Gate & Single Certificate Issuance:</b> Head Office Admin issues certificates for students who meet completion, exam, and Head Office verification rules; Students view and download issued certificates.
- <b>FR-12 — Bulk Certificate Generation:</b> Head Office Admin previews eligible students in a batch/course/franchise, queues background certificate generation without blocking the UI, skips ineligible/unverified records with clear reasons, prevents duplicate issuance, and lets Head Office download or track job status.
- <b>FR-13 — Certificate Authenticity Check:</b> Each issued certificate carries a unique verification code so Head Office or third parties can confirm its validity.
</toggle>

<toggle heading="h1">
Non-Functional Requirements

<b>1. Security & Data Integrity (</b><b><code>NFR-SEC</code></b><b>)</b><br />• <b>NFR-SEC-01 (Password & Token Security):</b> Hash passwords with <b>Argon2id</b> (unique per-user salt) and store password-reset/verification tokens only as <b>SHA-256</b> hashes. Never expose secrets, tokens, or raw credentials in logs or responses.<br />• <b>NFR-SEC-02 (Session & Abuse Protection):</b> Use short-lived access tokens (\$\\le 15\\text\{ min\}\$) with rotating <code>HttpOnly</code>, <code>Secure</code>, <code>SameSite</code> refresh tokens (revoking token families on reuse detection), plus <b>Token Bucket / Sliding Window</b> rate limiting on auth, registration, and certificate lookup routes.<br />• <b>NFR-SEC-03 (Encryption in Transit & At Rest):</b> Require <b>TLS 1.2+</b> for all traffic and <b>AES-256</b> encryption at rest for database records and generated certificate files.<br />• <b>NFR-SEC-04 (Audit Trails & Certificate Tamper Protection):</b> Maintain append-only audit logs (<code>actorId</code>, <code>role</code>, <code>franchiseId</code>, <code>action</code>, <code>targetId</code>, <code>timestamp</code>) for franchise status changes, admission updates, progress verifications, branch transfers, and certificate issuance. Issue each certificate a unique <b>128-bit CSPRNG</b> verification ID with a <b>SHA-256</b> integrity check.<b><br />2. Multi-Tenant Isolation & Authorization (</b><b><code>NFR-MTI</code></b><b>)</b><br />• <b>NFR-MTI-01 (Mandatory Branch Scoping):</b> Scope all branch-level records (<code>Batch</code>, <code>Staff</code>, <code>Registration</code>, <code>ProgressLog</code>, <code>ExamRecord</code>) by <code>franchiseId</code> and enforce <code>franchiseId === actor.franchiseId</code> on Franchise Owner/staff queries so branches cannot read or alter another branch's records.<br />• <b>NFR-MTI-02 (Strict Role Enforcement):</b> Enforce deny-by-default RBAC so only <b>Head Office Admin</b> can manage master courses/curriculum (<code>FR-07</code>), mark progress <code>VERIFIED</code> (<code>FR-08</code>), approve cross-franchise transfers (<code>FR-09</code>), and issue single or bulk certificates (<code>FR-11</code>, <code>FR-12</code>).<br />• <b>NFR-MTI-03 (Unified Student Identity):</b> Keep one globally unique <code>studentId</code> per student across batch moves and franchise transfers (<code>FR-09</code>), preserving academic/exam/certificate history without duplicating profiles.<b><br />3. Peak Traffic, Scalability & Performance (</b><b><code>NFR-PERF</code></b><b>)</b><br />• <b>NFR-PERF-01 (5,000 Concurrent Users):</b> Support <b>5,000 concurrent active users</b> and burst traffic up to <b>1,500 requests per second (RPS)</b> with a <b>less than 0.5% error rate</b> during peak events (exam date releases, admission rushes, certificate rollouts).<br />• <b>NFR-PERF-02 (Response Time & Mobile Responsiveness):</b> Keep <b>P95 read latency \$\\le 300\\text\{–\}400\\text\{ ms\}\$</b>, <b>P95 write latency \$\\le 500\\text\{ ms\}\$</b>, and <b>First Contentful Paint (FCP) \$\\le 1.8\\text\{ s\}\$</b> on standard 4G connections for students and classroom faculty.<br />• <b>NFR-PERF-03 (Stateless Scaling, Caching & Pooling):</b> Keep application nodes stateless behind a load balancer with horizontal auto-scaling, cache read-heavy catalogs/schedules in <b>Redis</b> (with invalidation on updates) and static/PDF assets on a <b>CDN</b>, enforce database connection pooling + pagination + compound indexes, and verify with <b>k6</b> load tests.<br />• <b>NFR-PERF-04 (Non-Blocking Bulk Certificates):</b> Enqueue bulk certificate jobs (<code>FR-12</code>) in <b>under 1 second</b> (<code>202 Accepted</code>) and process at least <b>100 certificates per minute</b> asynchronously via background workers.<b><br />4. Reliability, Concurrency & Recovery (</b><b><code>NFR-REL</code></b><b>)</b><br />• <b>NFR-REL-01 (Availability):</b> Target <b>99.5% monthly uptime</b> across Student, Franchise, and Head Office portals.<br />• <b>NFR-REL-02 (Race-Condition Safety):</b> Use atomic transactions/locks for batch seat checks and admission confirmations (<code>FR-06</code>) and idempotency keys (<code>studentId + courseId</code>) for registrations (<code>FR-05</code>) and bulk certificate jobs (<code>FR-12</code>) to prevent duplicate records or over-capacity batches.<br />• <b>NFR-REL-03 (Retries, Backups & Disaster Recovery):</b> Retry transient background worker failures with exponential backoff (up to 3 attempts), maintain automated backups/snapshots with <b>RPO \$\\le 24\\text\{ hours\}\$</b> (or \$\\le 1\\text\{ hour\}\$ with point-in-time recovery) and <b>RTO \$\\le 4\\text\{ hours\}\$</b>, and keep versioned backups of issued certificate PDFs.<b><br />5. Future Online & Hybrid Course Readiness (</b><b><code>NFR-EXT</code></b><b>)</b><br />• <b>NFR-EXT-01 (Delivery-Mode Agnostic Schema):</b> Include <code>deliveryMode</code> (<code>OFFLINE</code>, <code>ONLINE</code>, <code>HYBRID</code>) on courses, batches, and exams from V1, keeping physical room/branch fields optional or decoupled so online/hybrid courses require no core schema rewrite.<br />• <b>NFR-EXT-02 (Extensible Content & Eligibility Hooks):</b> Reference learning materials/assets via storage URLs/IDs rather than local disk, and drive progress (<code>FR-08</code>) and certificate eligibility (<code>FR-11</code>) through standard module/exam completion events that future online lessons or quizzes can feed directly.
</toggle>

