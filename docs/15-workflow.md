# Worflow

<b>KSDF · User journeys and decision log · 19 December 2026</b>

## Resume here

<b>All 22 planned workflows have been discussed and recorded.</b> Next review — resolve open business decisions and reconcile the requirements, portal specifications and API contracts with these choices. Fee clearance is the working interpretation of Flow 17 answer 9. Public verification by number and QR is the working interpretation. Flow 11 still needs a choice between branch-entered balances and status only. Student payments and refunds happen outside the platform. HQ will decide franchise payment collection separately.<br />Use this page to continue the discussion. Record new decisions under their flow, date changes and keep unresolved questions separate. Confirmed means chosen for product design. It does not mean implemented or approved for live deployment.

## 01 · HQ initialization — confirmed

| Decision | Selection |
| --- | --- |
| Administration | C — Organization owner with delegated administration |
| Developer access after handover | Yes. Retain technical access. Exact permissions still need definition. |
| Organization owner | Can view every operational record across HQ and branches. Viewing a record does not itself authorize editing or approving it. |
| Organization structure | Fully customizable departments, designations, roles and permissions with predefined templates |

### Proposed first login

1. The authorized company representative receives an owner invitation, verifies their email, sets a password and enrolls in MFA.
2. The owner sets up the company profile, branding, locations, calendar and policies.
3. Create departments and role templates, assign approvers and invite HQ employees.
4. Employees activate accounts and land in their authorized workspaces.<br /><b>Technical access proposal</b> — Keep developer maintenance separate from business administration. Require explicit, time-limited and audited approval for production business-data access.

## 02 · Employee management — confirmed

| Decision | Selection |
| --- | --- |
| 1 · HR scope | C — Complete HRMS |
| 2 · Multiple roles | Yes. One account may have several active roles. |
| 3 · Employee self-service | Yes. Use the existing login for personal and work areas. |
| 4 · Employee creation | C — Organization owner and authorized HQ HR create HQ employees. Branch owners create employees for their own branches. |
| 5 · Branch workforce | B — Branch-managed with HQ monitoring. HQ does not routinely create, edit, suspend or terminate branch employees. |

### Who handles each step

- <b>Hiring</b> — The responsible employer manages openings, applications, interviews, selection and offer letters.
- <b>Onboarding</b> — Check for duplicates. Record the employee number, work contact, joining date, employment type, department, designation, manager and location. Preview roles, resolve conflicts and send the invitation.
- <b>Activation</b> — Verify the invitation and identity, set credentials, enroll in MFA and review the profile. Show only authorized workspaces.
- <b>Daily work</b> — An employee who teaches and counsels can open both assigned classes and CRM follow-ups from the same account. Keep access scoped to assigned locations.
- <b>Self-service</b> — Own profile, shifts, attendance and correction requests, leave balances and applications, payslips, documents, tasks, announcements, and performance reviews. Resignations are handled outside the portal.
- <b>Management</b> — The responsible employer manages attendance, leave, payroll, deductions, payslips, document expiry, tasks, goals, appraisals, promotions, transfers and temporary cover.
- <b>Exit</b> — The employer records the exit and completes mandatory handover. End work access at the effective time. Suspension blocks active sessions immediately. See Flow 18 for temporary document access.

### Branch workforce privacy · Resolved in Flow 05

HQ monitoring covers professional details, qualifications and operational performance only. Branch salaries and confidential HR documents stay private to the branch. The organization owner retains visibility of operational records.

## 03 · Franchise acquisition — five decisions confirmed · 19 December 2026

| Decision | Confirmed direction |
| --- | --- |
| 1 · Application · C | Enquiry → HQ counseling → invitation to apply online |
| 2 · Temporary applicant portal · Yes | Track progress, upload documents, receive feedback and review agreements. |
| 3 · Ownership · C | One owner may operate multiple branches. Each branch requires a separate agreement and license. |
| 4 · Flat fee · D | Configure the flat fee separately for each agreement. |
| 5 · Payment collection · Deferred | HQ will decide later. No online, offline or combined method has been selected. |
| 6 · Physical inspection · Yes | HQ conducts an on-site infrastructure check with a checklist, photographs and an inspection report. |

### Proposed handoff to branch onboarding

1. HQ assigns an enquiry to a counselor. The applicant receives an invitation after qualification.
2. The applicant submits documents in the temporary portal. HQ requests corrections when needed and records the site inspection.
3. HQ reviews the application for that location. Approval leads to a branch-specific agreement, fee terms and license record.
4. Keep payment verification independent of the collection channel. Decide the activation conditions in Flow 04. An approved application alone does not grant branch access.<br /><b>Example</b> — An existing owner opening a second center remains the same franchise partner and receives a separate login for each branch. The new location has its own inspection, agreement, fee terms and license. Track activation separately for each location.

## 04 · Branch onboarding and activation · 19 December 2026

| Decision | Selection |
| --- | --- |
| 1 · Creation · A + C | HQ can create a branch manually or review and confirm an automatically generated draft. |
| 2 · Course assignment · A + B + C | Support direct HQ assignment, branch self-selection of published courses and branch requests requiring HQ approval. HQ selects one method per course for all branches. |
| 3 · Infrastructure · Yes | Maintain rooms, labs, equipment, computer counts, capacities, facilities and photographs. |
| 4 · Activation · Yes | HQ must grant final approval before operations start. |
| 5 · Public webpage · No | No dedicated public page per branch. A shared center directory is a separate feature. |
| 6 · Owner login · A | Use separate logins for each branch, including when the same person owns several. No consolidated owner dashboard or branch switcher. |
| 7 · Minimum requirements · Yes | HQ defines instructor, equipment, room and documentation requirements before a course can run. |

### Proposed sequence

1. HQ creates the record or confirms an existing draft. Match the location and agreement first to avoid duplicate branches.
2. Issue the branch-specific owner login for setup. Keep admissions disabled. The owner records facilities, staff and operating hours.
3. Evaluate course requirements. Depending on the course setting, HQ may assign directly, eligible branches may select courses marked open, and restricted courses require a request. Missing requirements block delivery under every route.
4. The owner submits readiness evidence. HQ returns specific corrections or approves activation. Only active branches may open admissions for eligible, authorized courses.

### Confirmed · Option A · Per-course configuration

Each course uses one method across the network. Branch-specific overrides are excluded. Eligibility checks still apply at each location.<br /><b>Design follow-up</b> — Reconcile the branch owner login rule with the earlier branch switcher design. Branch employees may hold multiple roles within one branch only.

## 05 · Branch employee onboarding — confirmed · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Hiring · C | Allow direct employee registration and the full recruitment process. |
| 2 · Teacher verification · A | The branch owner independently verifies teacher qualifications. No HQ approval step. |
| 3 · Custom roles · B | The branch owner can design roles from scratch without mandatory HQ templates. Roles apply only to the branch’s own operations. |
| 4 · Work location · A | One branch per employee. Multiple responsibilities within that branch are allowed. |
| 5 · Attendance · D | Support configurable manual, GPS and biometric attendance methods, individually or in combination. |
| 6 · HQ monitoring · A | Show professional details, qualifications and operational performance only. Exclude salaries and confidential HR documents. |
| 7 · Delegation · Yes | The branch owner can authorize a manager or HR executive to recruit, approve leave and manage attendance. |

### Proposed onboarding sequence

1. The owner or authorized delegate selects direct entry or converts a selected candidate into an employee draft.
2. Check for a current assignment elsewhere. Resolve any transfer before activating a second assignment. Do not build a comprehensive employee history or rehire workflow.
3. For teachers, the owner reviews credentials against the course requirements and records eligible courses. HQ sees qualification status without receiving confidential files.
4. Assign local roles, reporting manager, attendance settings and self-service access. Send an invitation and activate the employee after verification.
5. Show the employee their permitted duties and personal records. Keep delegated workforce actions attributable to the individual who performed them.

### Design checks

- [ ] A teacher who also counsels sees both work areas at the same branch. A second active branch assignment is rejected.
- [ ] A custom role cannot confer HQ or another branch’s authority. A delegated recruiter does not automatically gain payroll access.
- [ ] HQ screens, search and exports omit confidential HR files and salaries. Show operational attendance summaries without raw GPS or biometric data.

## 06 · Course management and curriculum — confirmed · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Course creation · A | HQ alone creates courses. Branches offer authorized courses under the assignment method defined in Flow 04. |
| 2 · Curriculum · C | HQ configures hierarchy levels, names and ordering per course. No fixed module or chapter sequence is required across all courses. |
| 3 · LMS · A | Academic management only. No built-in learning management system. |
| 4 · Course fees · C | HQ recommends fees. Each branch can set its own fee for an authorized course. Collection and payment rules belong to Flow 11. |
| 5 · Delivery · Yes | Support classroom, live online, recorded self-paced and hybrid delivery. |
| 6 · Assessment · Yes | Configure assessment types, passing marks and weightings per course. |
| 7 · Credentials · Yes | Allow multiple certificate types per course with distinct eligibility rules and templates. |
| 8 · Concurrent enrollment · Yes | A student may take several courses simultaneously under one account. Track each enrollment separately. |
| 9 · Versioning · C | Keep the original curriculum by default. Permit migration only with HQ approval. Preserve prior results, attendance and evidence. |

### Proposed operating flow

1. HQ drafts the course, defines the curriculum structure, assessment and award rules, delivery options, fee recommendation and assignment method. Publish a version after review.
2. Each authorized branch confirms instructor and infrastructure eligibility, sets its actual fee, chooses available delivery modes and schedules batches.
3. Students select a course and center. Keep the fee, course edition, timetable, progress and awards separate for each enrollment.
4. For online or recorded delivery, use external classes or materials. KSDF records delivery details, assessment outcomes and completion. External providers and the evidence required for self-paced completion are still open.
5. Before moving existing learners to a new edition, map completed topics, identify remaining requirements, record HQ approval and retain the original history.

### Design checks

- [ ] One course can show different fees at different centers without duplicating the catalog entry.
- [ ] A second enrollment does not replace the first. The learner can switch courses and see the corresponding records.
- [ ] Publishing a new edition leaves existing batches unchanged until an approved migration.
- [ ] Each award type is checked separately. Reissuing the same type cannot create duplicate valid credentials.

## 07 · Student discovery — confirmed · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Public browsing · A | Anyone can explore published courses and details without signing in. |
| 2 · Fee visibility · C | Show “Contact the center for fees.” Do not expose exact fees, starting prices or ranges through public listings, filters, comparisons or public API responses. |
| 3 · Center discovery · C | Offer state, district, city and PIN code search plus an interactive map and optional current location. Keep the shared directory without separate branch pages. |
| 4 · Comparison · Yes | Compare course duration, eligibility, curriculum, delivery, certification and available centers side by side. |
| 5 · Recommendations · B | Use rules based on interests, education and career goals. Explain matches without requiring an AI service. |
| 6 · Application paths · C | Visitors may apply directly or request counseling. Counseling is optional. |
| 7 · Wishlist · Yes | Save courses and centers. |
| 8 · No local offering · D | Offer nearby alternatives, available online options and an opt-in form to register interest in CRM. |
| 9 · Languages · Yes | Support multiple languages. Flow 21 selects automatic translation. Launch languages remain open. |

### Proposed handoff

A visitor explores, compares and selects a course. Apply carries the selected course and center into registration. A fee request, callback or counseling enquiry carries the selected context into CRM. If no suitable center is available, preserve the requested location and course for follow-up. A wishlist save alone does not authorize contact.

### Design checks

- [ ] Manual search works when location permission is denied.
- [ ] A visitor can compare courses and start an application without contacting a counselor.
- [ ] The public site never reveals branch pricing. A fee enquiry reaches the selected center when eligible.
- [ ] A language change preserves course selection and filters. Missing translations fall back to available content.

## 08 · Student CRM and counseling — confirmed · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Assignment · D | Configurable manual, round-robin and workload-based distribution. |
| 2 · HQ monitoring · B | Branch CRM analytics and lead status only. Exclude conversation content, counselor notes and contact details from HQ monitoring and exports. |
| 3 · Transfers · C | The receiving branch must accept the lead before ownership changes. |
| 4 · Communications · Yes | Support WhatsApp, email, SMS and click-to-call. Provider setup and activation remain separate. |
| 5 · Reminders · Yes | Remind counselors about follow-ups and escalate overdue work to the branch manager. |
| 6 · Scoring · D | Use automatic rule-based scoring with manual override. |
| 7 · Duplicates · C | Maintain one contact per confirmed person with multiple course interests. Flag uncertain matches for human review. |
| 8 · Views · Yes | Offer Kanban and table views of the same scoped leads. |
| 9 · Performance · Yes | Track monthly targets, confirmed admissions, response time and conversion rates. |
| 10 · Direct application · B | Automatically create a linked CRM lead and application. Counseling remains optional. |

### Proposed operating flow

1. Route an enquiry to the selected active center or the HQ intake queue if unmatched. HQ intake work is separate from monitoring branch-owned leads.
2. Assign a counselor under the configured rule. Keep ownership, follow-up dates and sales stage separate. Log scoring overrides with actor, reason and time.
3. On transfer request, the sending branch remains responsible until acceptance. If declined, retain the original owner. After acceptance, move pending work and restrict access to the new scope.
4. For a direct application, match a confirmed existing contact and relevant open lead where possible. Otherwise create the linked records. A retry must not duplicate either record. Do not force a counseling appointment.
5. Count conversion only when admission is confirmed. A lead creation alone does not authorize promotional contact.

### Access and verification

- [ ] HQ monitoring exposes only analytics and lead status across list, detail, search and export. Resolve the interaction with the owner’s broad Flow 01 access before granting any exception.
- [ ] A shared phone number does not merge two students. A second course interest preserves the original history.
- [ ] A transfer request cannot silently reassign a lead. Table and Kanban agree after acceptance.
- [ ] A repeated direct submission returns the existing application and lead link without counting an admission.

## 09 · Student registration — decisions recorded · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Registration · C | Students may register independently or with an authorized branch employee. |
| 2 · Login · C | Email, mobile number or permanent Student ID plus password. Student ID becomes available after first admission. |
| 3 · Verification · A | Verify accounts by email, including assisted registrations. Mobile OTP is not required. |
| 4 · Profile · A | Complete the full registration form at signup. Course-specific requirements are collected for the selected application. |
| 5 · Configuration · Yes | HQ configures required fields and documents by course. |
| 6 · Permanent Student ID · C | Generate once on first successful admission. Reuse across courses and transfers. |
| 7 · Same course at multiple branches · No | Interpreted as one active application per student per course across all branches. Applications for different courses remain allowed. |
| 8 · Document review · A | Authorized branch employees verify student documents. |
| 9 · Application drafts · Yes | Save and resume incomplete course applications after registration. |
| 10 · Minors · Yes | Include guardian details and consent where applicable. No automatic guardian portal access. |

### Proposed journey

1. Match an existing account or collect the full signup form. For assisted registration, the applicant controls their email verification and password.
2. Use an internal account reference before admission. Allow email login. Where a phone number is shared, direct the applicant to email instead of choosing an account automatically.
3. Select course and branch, load the applicable requirements and allow a draft. A draft is not a submitted application or a seat reservation.
4. On submission, enforce one active application per course across branches. Return the existing application if duplicated. Link the CRM lead and show an application reference.
5. Branch staff review documents and request corrections. Only the first successful admission generates the permanent Student ID. Every confirmed course enrollment has its own enrollment reference.

### Design checks

- [ ] Simultaneous submissions for the same course at two branches create only one active application.
- [ ] Two different courses may be pursued concurrently. Simultaneous first admissions share one permanent Student ID.
- [ ] Incomplete guardian consent prevents submission where required. Staff cannot set or retrieve the applicant’s password.
- [ ] A correction or retry preserves the original application and CRM link.

## 10 · Admission and seat allocation — confirmed · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Final approval · A | Authorized branch employees confirm admission independently. No HQ approval step. |
| 2 · Eligibility · B | The system applies configured course rules automatically. Branch staff verify source documents under Flow 09. |
| 3 · Student payments | No payment collection or processing on the platform. Flow 11 tracks external fee status. No mandatory payment condition for admission has been specified. |
| 4 · Batch · C | The student states a preference. The branch confirms allocation against availability. |
| 5 · Reservation · Yes | Support temporary seat holds. Duration and expiry rules remain to be defined. |
| 6 · Waitlist · C | Automatic queue with manual adjustments by authorized staff. |
| 7 · Admission without a batch · Yes | Allow confirmed admission with Awaiting Batch status until placement. |
| 8 · Automatic documents · Yes | Generate an admission letter, enrollment acknowledgment, digital student ID card and registration form PDF. |
| 9 · Withdrawal · C | Require branch approval and track the reason. Handle refunds externally. |
| 10 · Bulk admissions · Yes | Support Excel and CSV imports with validation, duplicate checks, eligibility checks and individual tracking. |

### Proposed operating rules

- <b>Waitlisted</b> — admission remains pending. A temporary seat hold counts against capacity until released or expired. Log queue adjustments with the actor and reason.
- <b>Admitted · Awaiting Batch</b> — confirm enrollment, issue the permanent Student ID on first admission, generate documents and count the CRM conversion once. Show the pending placement on the student dashboard. Do not consume a seat or start attendance.
- <b>Assigned</b> — check capacity when placing the learner, update the same enrollment and display the schedule. Never duplicate the admission or CRM conversion.
- <b>Withdrawal</b> — on approval preserve the reason and past records. Release any allocated seat.
- <b>Bulk import</b> — preview errors per row before confirmation. Apply the same admission rules as individual entry and avoid duplicates on retry.

## 11 · Student fees and external verification — 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Scope · B | Track fee status only per enrollment. No payment processing or transaction ledger. |
| 2 · HQ visibility · B | Aggregate reports only. Show counts by branch, course and status without individual student records or payment details. |
| 3 · Student visibility · Yes | Students should see their own fee and outstanding balance. Confirm how amounts will be supplied under the status-only model. Keep public pricing hidden. |
| 4 · Installment plans | Outside the portal. |
| 5 · Discounts, scholarships and concessions | Outside the portal. |
| 6 · Payment receipts | Outside the portal. |
| 7 · Academic restrictions · D | Configurable by branch within HQ-approved academic rules. No blanket restriction assumed. |
| 8 · Automated fee reminders | Disabled. |
| 9 · Branch expenses | Outside the portal. |
| 10 · Audited corrections · Yes | Keep the original entry. Record a linked reversal and corrected status with actor, time and reason. Actual refunds and payment reversals happen externally. |

### Proposed operating flow

1. Authorized branch staff verify the external record and update the enrollment status to unpaid, partially paid, paid or waived. Keep unverified records distinct from unpaid records.
2. The student sees their own current status and update date. HQ sees aggregate status counts only. Do not infer monetary totals from counts.
3. Apply only configured academic restrictions. Explain the affected action to the learner and direct them to the branch. Recheck restrictions after a correction.

### Open display decision

A partially paid status does not specify an amount. Option A — the branch supplies the current fee and remaining balance as display-only figures with a last-updated date. Option B — show status only and direct students to the branch for exact amounts. No installment tracking or payment ledger in either option.

## 12 · Batch, room and timetable management — confirmed · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Batch management · B | Branch owners and authorized branch employees create and manage batches. |
| 2 · Instructors · Yes | Assign multiple instructors to a batch, including separate theory and practical instructors. |
| 3 · Timetables · C | Generate schedules from availability and allow manual customization. |
| 4 · Conflict prevention · Yes | Block instructor, student and room overlaps and capacity violations, including manual edits. |
| 5 · Late joining · C | Permit joining during a configurable window after the batch starts. |
| 6 · Merge and split · Yes | Support both operations while preserving student and academic history. |
| 7 · Schedule changes · B | Instructors request cancellation or rescheduling. Branch management must approve before the change takes effect. |
| 8 · Recurrence · Yes | Support daily, alternate-day, weekday, weekend and custom weekly patterns. |
| 9 · HQ monitoring · Yes | Monitor capacity utilization, attendance, curriculum completion, instructor allocation and delays. |
| 10 · Batch completion · C | Check curriculum, attendance and assessments before authorized confirmation. |

### Proposed operating flow

1. Select an authorized course and published edition. Set dates, capacity, joining window, rooms and instructor availability.
2. Generate or edit recurring sessions. Check every occurrence and each learner’s existing schedule before publishing. If no timetable fits, show the conflicts for manual resolution.
3. Place eligible learners, including those awaiting a batch. Keep the effective joining date so earlier sessions do not count as absences.
4. Keep the published session unchanged during review. Recheck conflicts on approval, notify affected learners and preserve the original schedule in history.
5. For merges or splits, preview affected students, capacity and future sessions. Keep past attendance and marks linked to original placements.
6. Show completion exceptions for authorized review. Batch closure does not automatically issue individual certificates.

## 13 · Teaching, attendance and progress — confirmed · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Student attendance · C | Biometric integration for students. Employee attendance settings remain separate. |
| 2 · Session start and end | Instructor clock-in and clock-out controls for teaching sessions are outside scope. |
| 3 · Attendance corrections · B | Instructors may correct attendance during a configurable window after submission. Keep an audit history. |
| 4 · Topics · Yes | Instructors select covered topics from the batch’s assigned curriculum version. |
| 5 · Evidence · B | Optional supporting evidence. Missing attachments alone do not block progress. |
| 6 · Progress review · D | Automatically accept teaching progress. HQ audits periodically without routine per-session approval. |
| 7 · Progress levels · C | Track batch coverage and individual learner coverage separately. |
| 8 · Irregularities · Yes | Flag unusual progress jumps, repeated corrections, excessive cancellations, delays and duplicate evidence for review. Check teaching hours only when reliable data exists. |
| 9 · Student notifications | Automated attendance and progress notifications are outside scope. |
| 10 · Disputes · Yes | Students can dispute attendance and progress. Authorized staff review each case and preserve the resolution history. |
| 11 · Makeup classes · Yes | Support additional sessions for absences, missed topics and delayed batches. |
| 12 · Requirements · Yes | HQ configures attendance thresholds, minimum theory and practical hours and mandatory topics per course. |

### Revised progress example

Of 100 required topics, 60 were planned by today and 55 distinct topics were reported and automatically accepted. Batch coverage is 55%, five percentage points behind plan. A learner who attended sessions covering 48 distinct topics has 48% individual coverage. An audit is a separate review, not a prerequisite for counting reported topics. Count repeated topics only once.

### Proposed controls and unresolved details

- Associate biometric attendance events with the correct learner and scheduled session. Treat device outages as unresolved records until reconciled. Define the fallback and privacy procedures before rollout.
- After the correction window closes, route discrepancies through the dispute process. Keep original entries and reasons for changes.
- Define how actual teaching hours will be evidenced without instructor timers. Scheduled hours alone do not prove delivered hours.
- This choice replaces routine HQ verification of teaching progress in earlier design proposals. Exam publication and certificate approvals remain separate decisions.

## 14 · Examinations and makeup attempts — confirmed · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Exam delivery · D | Examinations take place externally. The platform manages schedules, attempts and marks. |
| 2 · Scheduling · A | HQ schedules all examinations, including retakes and makeup sessions. This supersedes the earlier branch scheduling window proposal. |
| 3 · Question papers · D | Outside platform scope. |
| 4 · Automatic exam eligibility | Outside platform scope. Do not automatically decide exam access from attendance, fees or curriculum progress. |
| 5 · Admit cards · No | No automatic admit card generation. |
| 6 · Marks entry · D | Configurable permissions determine who may enter marks. Publication is a separate permission. |
| 7 · Bulk entry · Yes | Support Excel and CSV marks imports. |
| 8 · Retakes after failure · C | Allow retakes up to the limit configured per course. |
| 9 · Makeup after absence · Yes | Preserve the absence and create a separate linked makeup attempt. |
| 10 · Final marks · D | Configure the calculation method per course, such as highest, latest or average. |
| 11 · Malpractice reporting · No | No dedicated incident reporting workflow. |
| 12 · Re-evaluation · Yes | Students may request a formal review. Preserve original marks and the decision history. |

### Proposed operating flow

HQ schedules the exam. Authorized staff record marks or an absence after external assessment. Validate imports against the roster, attempt ID and maximum marks. Show duplicate or invalid entries before saving. Keep each attempt distinct. Staff apply the configured course rule externally and enter or upload the final outcome for HQ review. The portal does not calculate results.

### Open details

- Decide whether an absence consumes an attempt. Keep absence distinct from a scored zero.
- Flow 15 assigns publication to HQ. Flow 16 requires a hold on certificate issuance while re-evaluation is open.
- Automatic exam eligibility is separate from the academic requirements in Flow 13 and credential checks in Flow 16.

## 15 · Result publication and corrections — confirmed · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Approval and publication · A | Only HQ approves and publishes results. |
| 2 · Automatic calculation · No | Authorized staff enter or import externally determined final marks, grades and outcomes. The portal does not derive them. |
| 3 · Grading · D | Configure percentage, letter grade, pass/fail or a combination per course. |
| 4 · Publication · C | Support individual and bulk publication. |
| 5 · Scheduling · Yes | HQ may schedule release for a specified date and time. |
| 6 · Marksheets · No | Do not automatically generate downloadable marksheets. |
| 7 · Access · B | Students see their own published results after login. No public result lookup. |
| 8 · Re-evaluation · C | The branch processes the request and HQ makes the final decision. |
| 9 · Corrections · B | Use an authorized revision workflow. Preserve original marks and complete change history. |
| 10 · Certification queue · Yes | A published passing result automatically enters certificate review. Issuance is a separate decision. |
| 11 · Analytics · Yes | HQ sees pass and failure rates, average scores, branch comparisons and subject performance where data permits. |
| 12 · Notifications · Yes | Notify students when results become available. |

### Proposed operating flow

1. Authorized staff enter or import outcomes using the course grading format. Validate required fields, ranges, duplicates and attempt references without calculating the final result.
2. HQ reviews individual records or a batch. Return errors for correction or approve for immediate or scheduled publication.
3. At actual release, show the result in the authenticated student portal, notify the student and queue a passing outcome once. Scheduling alone does not trigger these actions.
4. A student can request re-evaluation. Branch staff review and forward their findings to HQ. Record the decision and publish any approved correction as a new revision. Reconcile affected certificate reviews.

### Example

If a course uses the highest attempt, staff apply that rule before submitting the final result. HQ analytics may summarize published outcomes without changing a student’s recorded grade.

## 16 · Certification and verification — 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Issuing authority · A | Only authorized HQ staff may issue certificates. |
| 2 · Generation · C | Generate PDFs from templates or upload externally designed certificates. |
| 3 · Template designer · Yes | HQ can configure layout, branding, student fields, signatures and QR placement. |
| 4 · Eligibility · C | Run preliminary checks automatically, then require HQ approval. |
| 5 · Bulk issuance · Yes | Support batches with individual status and failure reasons. |
| 6 · QR code · Yes | Every issued certificate, including an uploaded design, carries its own QR code linking to official verification. |
| 7 · Public verification · Yes | Public access confirmed. Working interpretation — certificate number lookup and QR scanning are both available. |
| 8 · Public display · C | Display a complete certificate preview. |
| 9 · Student download · Yes | Students download their own issued digital certificates through the portal. |
| 10 · Physical distribution · No | Printing, dispatch and delivery tracking are outside scope. |
| 11 · Revocation and replacement · Yes | HQ records reasons and approval history and preserves previous verification records. |
| 12 · Expiry · A | Lifetime validity with no scheduled expiry. Revocation or replacement can change the current status. |
| 13 · Re-evaluation · Yes | Block issuance while a relevant re-evaluation is open. |
| 14 · Employer workspace · No | Employers use public verification without a dedicated portal. |

### Proposed handoff and checks

1. A published passing result creates one review item. Show eligibility issues and any re-evaluation hold. After resolution, rerun checks against the current result before HQ approval.
2. Reserve a unique number and QR code before finalizing the artwork. For external designs, supply the QR for inclusion or place it in a designated area. Confirm the code resolves to the correct record before activation.
3. Recheck holds at issuance, including each bulk item. Retrying a failed item must not duplicate an existing valid award.
4. Show the current status alongside the preview. Mark superseded or revoked previews clearly and retain historical verification links.

### Public preview design decision

A complete public preview reveals every printed field, potentially including grades, student IDs and signatures. Keep the private results portal separate. Before release, HQ should confirm which fields belong on public-facing certificates and review uploaded designs for accidental disclosure. Do not expose unrelated student records.

## 17 · Student transfers — 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Initiation · A | Only students initiate ordinary transfer requests. |
| 2 · Within a branch · A | Branch management approves batch changes. |
| 3 · Between branches · C | Both sending and receiving branches review before HQ gives final approval. |
| 4 · Course change · A | No transfer between courses. |
| 5 · Delivery mode | No delivery mode changes through transfer. |
| 6 · Previous topics | Topic equivalence and remapping are outside the transfer workflow. Preserve historical records. |
| 7 · Temporary suspension | No enrollment pause or resume option. |
| 8 · Transfer limit | Configure a maximum per enrollment. The number remains open. |
| 9 · Fee status · Yes | Interpreted as requiring fee clearance before transfer. Use recorded status without collecting payment. |
| 10 · Audit history | Keep source and destination, reason, decisions, actors, dates and placement history. |
| 11 · Emergency exception | HQ may initiate bulk transfers for closure, franchise termination or other disruption. |

### Proposed ordinary transfer

The student selects an eligible destination for the same course and delivery mode. Check the transfer limit, fee clearance and available seats. Route the request to the required reviewers. Recheck capacity at confirmation. Close the previous placement only when the new placement starts. Keep the same student identity and enrollment. A rejected request leaves the original placement unchanged.

### Emergency handling

HQ initiation is an exception to the student-only rule. Track each learner separately. No waiver of limits, clearance or review rules has been approved. Define the fallback when a closed branch cannot review.

## 18 · Employee lifecycle and handovers — confirmed · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Resignation | No resignation requests through the portal. |
| 2 · Notice period | No notice-period management. |
| 3 · Handover | Mandatory before exit closure. Reassign open tasks, batches, leads, documents and other duties. |
| 4 · Promotion · C | Suggest permissions for the new role. An administrator reviews and approves before grants change. |
| 5 · Temporary assignments | Allow selected duties for a defined period within existing employment boundaries. |
| 6 · Suspension and termination · A | Only the respective employer’s management may act. HQ manages HQ employees. Branch management handles its employees. |
| 7 · Suspension | Revoke all active sessions immediately. |
| 8 · Former employee access · B | Allow limited read-only access to personal employment documents for a configurable period after exit. |
| 9 · Employment letters | Automatic generation is outside scope. |
| 10 · Rehire | No rehire using previous employee history. |
| 11 · Disciplinary actions | No disciplinary case management. |
| 12 · History | No comprehensive activity or employment history feature. Existing record-specific audit requirements remain separate. |

### Proposed handover sequence

1. Employer management initiates an exit after an external decision. Identify open responsibilities and assign eligible replacements.
2. Revoke work access when employment ends or immediately on suspension. Pending handover must never extend work access. Management can finish reassignment if the employee is unavailable.
3. Confirm all handovers before closing the exit. Preserve authorship on existing teaching, admission and other business records.
4. For eligible former employees, restrict the temporary self-service view to their own previously supplied documents and payslips. Expire this access automatically. Do not restore the employee workspace.

## 19 · HQ branch monitoring and compliance — confirmed · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Central dashboard · Yes | HQ can filter network performance by state, district and branch. |
| 2 · Interactive map · Yes | Show branch locations, operating status, student counts and performance indicators. |
| 3 · Automatic scoring · Yes | Calculate a branch performance score. The formula and weights remain open. |
| 4 · Comparison · Yes | HQ can compare branches side by side for the same reporting period. |
| 5 · Irregularity detection · Yes | Flag unusual patterns and operational exceptions for human review. |
| 6 · Periodic inspections · D | Outside platform scope. The initial franchise site inspection in Flow 03 remains required. |
| 7 · Compliance notices · Yes | HQ can issue notices. Branches can respond and submit corrective evidence. |
| 8 · Branch dashboard · Yes | Each branch sees its own performance, pending work and improvement areas. |
| 9 · Ranking · D | Show only the branch’s own position and network average. No peer leaderboard or other branches’ records. |
| 10 · Downloads · Yes | Authorized HQ staff can export scoped Excel, CSV and PDF reports. |
| 11 · Minimum performance thresholds · No | No HQ-configurable branch performance cutoffs. Existing course and operating requirements remain separate. |
| 12 · Suspension · B | HQ decides manually. No score, flag or notice automatically suspends a branch. |

### Proposed review flow

HQ checks a flagged record against past trends and comparable data. For example, a sudden jump in completed topics prompts review. HQ may dismiss the flag or issue a notice. The branch responds, and HQ records whether to close the case, request further action or separately consider suspension.

### Reporting controls

Apply existing privacy boundaries to maps, comparisons and downloads. Keep branch CRM monitoring to analytics and status, student fees to aggregates and confidential HR records out of reports. Define the scoring period, weights, missing-data treatment and tie rules before publishing rankings.

## 20 · Franchise renewal, suspension and closure — confirmed · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · License validity · C | Configure separately for each agreement. |
| 2 · Expiry reminders · Yes | Automatically remind the branch before expiry. Reminder intervals remain configurable design details. |
| 3 · Renewal · C | The branch owner or HQ may initiate renewal. |
| 4 · Grace period · C | Configure the grace period per agreement. |
| 5 · Operational access · C | Only an explicit HQ decision restricts operations. Neither expiry nor the end of grace automatically removes access. |
| 6 · Teaching during suspension · C | HQ decides separately for each suspension whether existing classes may continue. |
| 7 · Voluntary closure · Yes | Branch owners may request permanent closure. |
| 8 · Student relocation · C | HQ recommends suitable alternatives and each student selects an available destination. |
| 9 · Termination · Yes | HQ may permanently terminate an agreement with a mandatory recorded reason and decision. |
| 10 · Archives · A | Permanently archive closed branch records. |
| 11 · Reopening · C | Eligibility for reopening depends on the recorded closure reason. |
| 12 · Ownership transfer · Yes | Support ownership changes subject to HQ approval. |

### Proposed operating rules

- Track license dates separately from operational permissions. Flag expired agreements for HQ review. Replace earlier automatic expiry restrictions in the implementation design with the explicit HQ decision.
- On suspension record the decision, effective date and whether current classes may continue. Keep access to authorized student records separate from staff permissions.
- For closure, HQ may initiate bulk relocation under Flow 17. Offer compatible centers with capacity, preserving course and delivery mode. Record each student’s choice and escalate unresolved cases. Preserve academic history and avoid duplicate enrollment.
- For an ownership transfer, verify the incoming owner, record approval and effective date, revoke outgoing access and issue individual credentials. Keep the branch history intact.
- Define eligible closure reasons before enabling reactivation. Distinguish the permanent branch archive from confidential employee and learner data when finalizing retention policies.

## 21 · Website and media management — confirmed · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Layout · A | Fixed layouts with editable text and media. No page builder or section rearrangement. |
| 2 · Publishing · A | Any authorized HQ content editor may publish directly without a separate publisher approval. |
| 3 · Responsive content · Yes | Provide desktop and mobile content and media variants within the fixed templates. |
| 4 · Scheduling · No | Editors publish and remove content manually. No timed publication or automatic expiration. |
| 5 · Version history · No | No full CMS revision history or rollback feature. |
| 6 · Media library · Yes | Centralize images, video and documents with folders, tags, cropping, compression, duplicate detection, usage tracking and rights information. |
| 7 · Translation · B | Translate website content automatically for supported languages. |
| 8 · Branch submissions · Yes | Branches submit stories, photos and achievements. An authorized HQ editor reviews and approves them before publication. |
| 9 · Statistics · A | Automatically display verified aggregate counts from authoritative records without a separate publication approval. |
| 10 · SEO · Yes | Manage URLs, metadata, structured data, sitemaps and social previews. |
| 11 · Campaigns · Yes | Use predefined announcement, banner and popup slots. Editors manually take campaigns down. |
| 12 · Analytics · Yes | Track visits, traffic sources, course interest and enquiry conversions. |
| 13 · Branding · No | No branding controls in the CMS. The approved logo, palette and typography stay fixed. |
| 14 · Staging · Yes | Preview major changes privately before making them public. |

### Publishing example

A branch sends an event photo and caption to HQ. The HQ editor checks the submission and usage rights, selects separate desktop and mobile crops, checks translated previews and publishes directly. Staging changes remain private until publication. The same editor can take the item down manually.

### Scope and handoff

Flow 21 supersedes earlier proposals for mandatory separate publisher approval, scheduled releases and editorial rollback. Preserve the current live content while edits are in staging. Public statistics exclude student identities, individual branch fees and private CRM records. The translation service and launch languages remain open.

## 22 · Support, disputes and escalation — confirmed · 19 December 2026

| Decision | Selected approach |
| --- | --- |
| 1 · Support scope · B | Basic complaint and enquiry forms with request tracking. |
| 2 · Access · A | Only registered users can submit support requests. Public course and franchise enquiries remain separate CRM flows. |
| 3 · Assignment · C | Route automatically by category and allow authorized manual assignment or reassignment. |
| 4 · Direct escalation · Yes | Students may send complaints directly to HQ, including complaints about their own branch. |
| 5 · Priority · Yes | Low, medium, high and critical. |
| 6 · Resolution deadlines · Yes | Configurable service deadlines. Exact durations remain open. |
| 7 · Overdue escalation · Yes | Automatically escalate overdue requests to the designated higher authority. |
| 8 · Attachments · Yes | Allow supporting documents and screenshots. |
| 9 · Conversation threads · No | No back-and-forth messaging within a request. |
| 10 · Reopening · Yes | Users can reopen unresolved requests. |
| 11 · Knowledge base · Yes | Provide FAQs, instructions and troubleshooting guides. |
| 12 · Feedback · Yes | Request a satisfaction rating and optional comments after resolution. |
| 13 · HQ analytics · Yes | Report volume, unresolved cases, resolution times, department performance and satisfaction. |
| 14 · Technical escalation · Yes | Route technical issues to the developer team through the technical administration workspace. |

### Proposed user journey

1. A registered user checks the knowledge base or submits a category, subject, description and optional attachments. A student may select direct HQ review.
2. Show a reference, current status and target resolution date in My requests. Route direct HQ complaints outside the ordinary branch queue.
3. The assigned team reviews the request. Escalate overdue work automatically. For technical issues, share only the diagnostic details needed by the developer team.
4. Show the resolution summary and status history. The user can rate the outcome or reopen the same reference with a reason and optional new evidence. A reopening is a status change, with no conversation thread.

### Implementation checks

- [ ] A visitor can make a public CRM enquiry but cannot submit a support request without signing in.
- [ ] A complaint against a branch reaches HQ without exposing the complaint or attachments to that branch by default.
- [ ] Reassignment preserves the existing deadline and overdue escalations do not create duplicate cases.
- [ ] A reopened request retains the original reference and resolution history.

## Related specifications

- <mention url="https://app.notion.com/p/43b334c15d1c8170ab77f97501975450">1. Problem Analysis and Product Requirements — V4</mention>
- <mention url="https://app.notion.com/p/43b334c15d1c8174b287c6ed1c76969a">5. Authorization, RBAC & Permission Matrix</mention>
- <mention url="https://app.notion.com/p/43b334c15d1c81a3a39cc2fb07cd6c39">6. Business Rules & State Machines</mention>
- <mention url="https://app.notion.com/p/43b334c15d1c81f78022e38fa7dcd82f">3.1 Student Portal — Features, UX & Permissions</mention>
- <mention url="https://app.notion.com/p/43b334c15d1c8120b377e495521fe98f">3.2 Branch Portal — Features, UX & Permissions</mention>
- <mention url="https://app.notion.com/p/43b334c15d1c81a896edd9281d3da3d7">3.3 Head Office Portal — Features, UX & Permissions</mention><br /><b>Follow-up for engineering</b> — Reconcile the complete HRMS scope, owner visibility and branch-managed workforce with earlier requirements and permissions before implementing them.

