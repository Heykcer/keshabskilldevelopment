Here is the result of "fetch" for the Page with URL https://app.notion.com/p/43e334c15d1c81529435f62233b4df71 as of 2026-12-22T08:17:56.450Z:
<page url="https://app.notion.com/p/43e334c15d1c81529435f62233b4df71">
<ancestor-path></ancestor-path>
<properties>
{"title":"10 Â· Testing, Deployment & Implementation Roadmap â€” V5"}
</properties>
<iconMetadata>null</iconMetadata>
<content>
## Release position

<b>Development only Â· Phase A is blocked by session handling.</b> The first milestone is a student signing in, opening the dashboard, refreshing it and signing out. Use synthetic records until the pilot gates pass.

## Repository baseline Â· 22 December 2026

Reviewed <code>keshabskilldevelopment-main.zip</code>. The Next.js web app and Express API both built successfully. All four API tests passed. The snapshot contains 12 page routes, 12 API route modules and seven numbered PostgreSQL migrations. Earlier V5 reference tests cover the design separately. A screen or handler alone does not establish a working journey.

| Area | Built in the snapshot | Issue or missing evidence |
| --- | --- | --- |
| Identity and roles | Registration, login, refresh, logout, reset and workspace routes. Student, branch and HQ screens exist. | Reproduced registration 201, login 200 and profile 401 with the browserâ€™s cookie-based request pattern. The API returns tokens in JSON and reads a bearer header. |
| Database and delivery | SQL migrations, seed script, workspace builds and API smoke tests | The test server lacked pgcrypto. All seven migrations ran after omitting that extension statement in a temporary copy. The runner also applied seed.sql. An unchanged clean install still needs verification. |
| HQ and branch operations | HQ overview, course and audit views, employee, grant and suspension APIs | Verify employer boundaries and complete site onboarding, scoped staff administration and lifecycle controls. |
| Public site and CMS | Home, course detail, centres, inquiry and verification pages. Catalogue and CMS routes exist. | Course and centre lists still read local fixtures. Trace published revisions through to public pages. |
| CRM and intake | Inquiry, lead activity, transitions, metrics, student applications and withdrawal | Prove inquiry ownership, duplicate handling, consent, assignment and registration under retries. |
| Admissions and batches | Branch queue, batch creation, transactional seat count and row lock | Admission requires a batch, defaults to the first choice and leaves registration pending. The queue expects an email absent from the response. Approval scope and course matching need enforcement. |
| Learning and credentials | Attendance, schedule, exams, results, transfer, credential PDF and public verification routes | Verify publication visibility, corrections, transfer continuity and issuance rules end to end. |
| Workforce and support | Staff and grant APIs provide a starting point | Leave, employer-specific records, exit, notices and confidential support still need implementation or evidence. |

## First sprint Â· unblock the portals

Work in order. Keep each item open until its check passes against the application.

- [ ] <b>A1 Â· Session continuity â€” Web and API.</b> Align the login page, shared request client and auth middleware on one session contract. Cover profile, refresh, expiry and logout. Pass when each role reaches its own dashboard after reload and logout prevents reopening protected data.
- [ ] <b>A2 Â· Repeatable database setup â€” Backend.</b> Restrict the migration runner to numbered migrations. Make demo seeding explicit. Run the unchanged scripts twice on a clean compatible PostgreSQL instance. Expect seven migration records, no sample data and no changes on the second run.
- [ ] <b>A3 Â· Permissions â€” Backend and QA.</b> Check active grants, employer, branch and resource ownership on the server, starting with admission approval. Exercise two branches, HQ, a student and a revoked staff account. Denied actions must leave records and seat counts unchanged.
- [ ] <b>A4 Â· Regression checks â€” Engineering.</b> Add database-backed tests and a browser login journey to CI alongside both builds. Record the tested revision and results. Repeat the original login failure case before closing A1.

## Delivery backlog

Follow the Aâ€“F gates below. Within each phase, finish the numbered steps in order. Test IDs refer to the acceptance suite on this page.

| Phase | Implementation sequence | Demonstration required |
| --- | --- | --- |
| A Â· Blocked | A1â€“A4 above. Establish staff duties now so later screens use real grants. | Three working portal sessions and denied cross-branch actions. T01, T02, T04, T05 access checks. |
| B Â· Partial | B1 Partner approval, agreements and site readiness. B2 Scoped employee assignment. B3 Versioned courses, regional offerings and CMS publication. Replace catalogue fixtures across lists, detail pages and inquiry choices. | HQ publishes a new category and offering outside Odisha without a code change. Visitors see only active offerings. T03â€“T07, T21. |
| C Â· Partial, admission blocked | C1 Connect inquiry to CRM and application. C2 Repair admission and queue contracts. C3 Add scheduling, seat holds, transfers and fee status history. Keep payments off-platform. | One applicant moves from inquiry to admission, then placement. A retry cannot consume a second seat. T08â€“T12, T17. |
| D Â· Partial | D1 Teacher attendance and progress. D2 External marks, review and release. D3 Credential review, issue, PDF and verification. | A student sees published results only. An open review blocks issuance. T13â€“T16. |
| E Â· Partial | E1 Employer-specific HR, leave and exit. E2 Network flags, licences and closure. E3 Notices, restricted tickets and attachment access. | Revoked staff lose access, academic history remains available and HQ-only complaints stay private. T02, T05, T18â€“T20, T22. |
| F Â· Pending evidence | F1 Run all 22 journeys on desktop and mobile with synthetic users. F2 Verify accessibility, load, monitoring, backup restore, rollback and free-tier limits. F3 Obtain pilot approval and review outcomes before expansion. | Attach pass or failure evidence for every case, name the release owner and document unresolved risks and costs. |

## C2 Â· Admission repair checklist

- [ ] Return agreed applicant display fields in the branch queue. Resolve eligible batches separately by branch and course. Remove automatic first-batch selection.
- [ ] Validate the pending application and approving staff member in the transaction. Issue or reuse one permanent student number. Save the admission, update the application and record the event together.
- [ ] Allow <b>Awaiting Batch</b> without consuming a seat. Remove the admitted applicant from the pending queue and show the same status to the student.
- [ ] Place the student later using the existing capacity lock. Keep the request key stable across retries. Verify one placement, one event and no duplicate conversion.
- [ ] Run the concurrency and rollback cases below before marking this complete.

<b>Tracking rule</b> â€” Update the relevant row after each merge with revision, test result and remaining blocker. Mark a journey verified only after its allowed and denied cases pass.

## Implementation order

| Increment | Scope and lead | Exit condition |
| --- | --- | --- |
| A Â· Foundation | Product confirms policy. Backend builds identity, staff scopes, migrations and CI. | Two employers and two branch logins pass negative access tests. Rehearse rollback. |
| B Â· Network and public | Full-stack team builds applicant invitations, agreements, branch readiness, course editions, public search and CMS. | A new regional offering appears without hard-coded categories. Unpublished content stays private. |
| C Â· Intake and seats | Backend builds matching, consent, CRM, enrollment, batch scheduling, holds and transfers. | Two concurrent attempts cannot oversell. Two applications and two batches still display two applicants. |
| D Â· Academic records | Academic lead and engineering verify attendance adapter, progress, external marks, reviews, publication and credentials. | Replay and late review cannot create an invalid duplicate certificate. |
| E Â· Workforce and support | Employer HR verifies payroll boundaries, leave and exit. Operations verifies notices and restricted support. | Revocation, former staff expiry, escalation and cross-scope file tests pass. |
| F Â· Controlled pilot | Release owner verifies observability, continuity, load, accessibility and user acceptance. | Named approver accepts evidence and costs for selected sites. Expand only after a pilot review. |

## Workflow acceptance suite

Execute each case with permitted and denied identities. Record build, fixture, role, input, actual outcome, evidence and retest owner. These are test specifications, not reported passes.

| Test | Scenario | Expected result |
| --- | --- | --- |
| T01 | Governance Â· Owner | A developer cannot publish results by virtue of technical access. |
| T02 | HQ workforce Â· HQ HR | An employee with two duties sees both and only their own payslip. |
| T03 | Franchise intake Â· Partner reviewer | Approving a second site never activates it automatically. |
| T04 | Branch setup Â· HQ operations | One owner with two sites cannot switch centers inside a branch session. |
| T05 | Branch workforce Â· Branch owner | A second concurrent branch assignment fails. HQ sees no branch payroll. |
| T06 | Catalog Â· HQ academics | Publishing a revision leaves existing cohorts unchanged until approved migration. |
| T07 | Discovery Â· Visitor | An empty region offers alternatives, online options and opt-in interest. No public prices. |
| T08 | Student CRM Â· Counselor | Repeat submission links one lead. Rejected transfer retains the prior owner. |
| T09 | Registration Â· Applicant | Two concurrent submissions to different branches for one course leave one active application. |
| T10 | Admissions Â· Branch admissions | First admission generates one student number. Later placement creates no new conversion. |
| T11 | Fee status Â· Branch finance | A correction preserves the old status. No checkout, reminders, receipts or expense ledger. |
| T12 | Scheduling Â· Coordinator | A conflicting replacement leaves the published schedule intact. |
| T13 | Teaching Â· Teacher | Replayed attendance counts once. Repeat topics never double-count progress. |
| T14 | Exams Â· HQ exams | Absence stays distinct from zero after a makeup attempt. |
| T15 | Results Â· HQ exams | Students cannot see drafts. A published pass queues one review and sends a notice. |
| T16 | Credentials Â· HQ credentials | An open re-evaluation blocks issuance even after a job is queued. |
| T17 | Transfers Â· Student | Failed destination allocation retains the source placement. HQ can initiate emergency bulk moves. |
| T18 | Staff exit Â· Employer | Unfinished handover never prolongs login. No resignation portal or disciplinary module. |
| T19 | Network Â· HQ operations | A flag never suspends operations. Export respects field restrictions. |
| T20 | License lifecycle Â· HQ operations | Passing expiry alone changes no permissions. Closure preserves academic access. |
| T21 | Publishing Â· HQ editor | Private preview leaves live content unchanged. No scheduled publishing or rollback UI. |
| T22 | Support Â· Registered user | A complaint sent directly to HQ stays outside branch search and attachment access. |

## Mandatory regression cases

- Two registrations and zero, one or two batches must produce two registration rows. Resolve batch choices separately.
- Run two transactions for one remaining seat, then retry the winner, alter its payload and revoke its grant. Expect one placement, one event, one replay, a conflict and an access denial.
- Confirm two courses concurrently for one person and verify one permanent student number. Reassign across branches with preserved attendance. Inject failure before commit and verify the old placement remains active.
- Rehearse concurrent hold expiry and allocation, scheduled publication and correction, delayed device events and notification retries.

## Deployment runbook

1. Pin dependencies, build the web runtime and API, validate OpenAPI and permission coverage, apply DDL in an empty database and run the SQL checks. Use separate credentials per environment.
2. Test expansion migrations against a restored staging copy. Count orphans, open placements, awards and unprocessed events. Keep old readers compatible until cutover.
3. Snapshot, release to a limited group, probe readiness, authorization and a synthetic admission. Pause on excess errors, lost events or a visibility violation. Roll back compatible services and reconcile committed writes.
4. Monitor p95 by route, error rate, connection saturation, queue age, device backlog, hold expiry, publication delays and backup freshness. Route privacy incidents to the designated incident lead.
5. Ramp representative staging traffic to the chapter 01 targets. Measure cold starts separately. Exercise worker loss and database restoration. Restore both data and private files into an independent environment with outbound delivery disabled.
6. Compare issue codes, file digests, enrollment and placement counts, pending jobs and audit records. Record measured recovery time and data loss. Prevent split writes during failover. Repeat monthly and after material changes.

## Cost and ownership

Use existing hardware and synthetic integrations for the â‚¹0 initial profile. Require quotes and owner approval before enabling paid messaging, translation, devices, maps, storage, backup or redundant compute. Assign implementation, independent review and release evidence across the three-person team.<br /><b>Final gate</b> â€” no unresolved critical access or integrity defects, explicit policy decisions, passing restoration evidence and named business acceptance.
</content>
</page>
