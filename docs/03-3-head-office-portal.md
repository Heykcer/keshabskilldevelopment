# 3.3 Head Office Portal — Features, UX & Permissions

<b>Design specification · Proposed</b> — HQ screens and role assignments are planned.<br /><mention url="https://app.notion.com/p/43b334c15d1c8170ab77f97501975450">1. Problem Analysis and Product Requirements — V4</mention> · <mention url="https://app.notion.com/p/43b334c15d1c8174b287c6ed1c76969a">5. Authorization, RBAC & Permission Matrix</mention>

## Who uses this portal

Head Office governs the network through delegated responsibilities. Department names are proposals. A department is an organizational unit, a designation is a job title and a role is a set of permissions. A manager relationship grants no automatic access.

## Headquarters mandate and decision ownership

<b>Proposed operating model</b> — HQ sets network policy, authorizes branches, protects learner records and remains accountable for official academic outcomes. Branches deliver training and manage daily operations within delegated authority. These duties can be shared across a small team. Record a named owner and backup for each function before launch.

### Who decides what

| Decision | Accountable HQ function | Branch responsibility | When HQ intervenes |
| --- | --- | --- | --- |
| Strategy and service standards | Director sets targets, approves budgets and assigns policy owners | Submit capacity plans and explain performance gaps | Changes to policy, spending or unresolved network risks |
| Partner and center lifecycle | Franchise operations authorizes activation, renewal, pause and closure after evidence checks | Maintain local details and submit agreement, readiness and renewal evidence | Missing evidence, expired license or service disruption. Protect existing student records and arrange continuity. |
| Employees and access | HR maintains HQ employment and reporting lines. Access administration authorizes scoped permissions. | Manage own staff within delegation, request assignments and hand over duties | Cross-center assignments, privileged access, conflicts or suspension. Branch employment does not automatically transfer to HQ. |
| Admissions and transfers | Operations sets admission rules and decides inter-branch transfers | Review applications, allocate seats if authorized and approve local moves through the owner | Admission authority remains open. Escalate disputed decisions, cross-center moves and closure cases. Never override capacity. |
| Curriculum and quality | Academic lead publishes course editions, sets standards and verifies evidence | Deliver approved topics, maintain attendance and submit evidence | Missing evidence, unexplained coverage changes or mismatch between editions |
| Exams and results | Exams officer sets windows, reviews corrections and publishes results | Schedule within windows, submit marks and document absences | Disputed marks, makeup exceptions or corrections after publication |
| Credentials | Credential officer issues, replaces and revokes certificates | Correct missing evidence and explain status to learners | Eligibility holds, disputed authenticity or replacement requests |
| CRM and partnerships | CRM manager owns routing and follow-ups. Partner reviewer decides franchise applications. | Counsel assigned student leads and record outcomes | Unassigned leads, overdue follow-ups, ownership disputes and all partner reviews |
| Finance | Finance reconciles flat-fee agreement evidence and escalates discrepancies | Supply authorized receipts and references | Disputed or missing payments. Student fee collection and refund authority remain undecided. |
| Website and communications | Authorized publisher approves public content and restores revisions | Submit verified center details and corrections | Unverified claims, rights concerns or inaccurate public information |
| Privacy, security and audit | IT contains incidents. Independent audit reviews access and decisions. | Report suspected exposure, preserve evidence and cooperate with review | Suspected data exposure, unauthorized access or interruption affecting learners |

### Escalation and decision record

1. Branch staff open a case with the center, affected record, issue, evidence, action already taken and requested outcome. Report suspected exposure immediately through a restricted channel.
2. The responsible HQ function assigns a reviewer and due date. If the reviewer submitted the work, route it to an independent backup. Escalate unresolved policy disputes to the director.
3. Record the decision, reason, actor, time and effective date. Notify the branch and share only the learner-facing outcome with the student. Keep internal notes private.
4. Close after confirming the action took effect. Preserve the original decision when an appeal or correction is opened.

### Suggested review schedule

- <b>Daily</b> — triage blocked admissions, pending transfers, overdue reviews, failed issuance and incidents.
- <b>Weekly</b> — review branch attendance, verified coverage, unresolved complaints, overdue leads and expiring licenses. Assign each exception to an owner.
- <b>Monthly</b> — directors review branch performance, fee reconciliation, access exceptions, recovery evidence and corrective actions. Record decisions and follow-up dates.

### Decisions requiring company sign-off

- [ ] Name each accountable owner, backup reviewer and escalation deadline.
- [ ] Confirm final admission authority, partner versus branch licensing and which staff records HQ may access.
- [ ] Approve student fee responsibilities, academic thresholds, appeals, guardian disclosure and retention rules.

## First screen · /hq

- <b>Desktop</b> — persistent navigation for Overview, Network, People, CRM, Academics, Exams, Credentials, Website, Reports and Security. Top bar shows scope, period and search. The first row prioritizes overdue approvals, expiring licenses and blocked work. Below it show trends, comparison table and a review queue.
- <b>Mobile</b> — Overview, Reviews, Search and More. Replace wide tables with prioritized records. Show the affected center and reason before confirmation. Reserve complex bulk previews for layouts where every exception can be inspected.
- <b>Visual design</b> — navy navigation, ivory background, saffron highlights and restrained green success indicators. Pair charts with accessible tables, definitions, denominators and freshness. Never infer missing figures or center locations.

## Department and role matrix

| Responsibility | Can see | Can do with a grant | Boundary |
| --- | --- | --- | --- |
| Executive or director | Authorized totals, branch comparisons, trends and high-priority exceptions | Filter period and region, investigate anomalies and route reviews | Summary access alone does not reveal student files or grant approvals |
| Franchise operations | Partners, branches, agreements, license status, renewal dates and operational exceptions | Maintain branches, change status with reasons and review cross-branch moves | No automatic fee verification or academic publication |
| HR administrator | Employee directory, employer, manager, department, job title, location and work history | Create employees, assign duties, invite, transfer and coordinate exit | No automatic privileged grants or unrestricted partner staff records |
| Access administrator | Permissions, role definitions, scoped grants, conflicts and expiry | Preview, authorize and revoke eligible grants | No self-grants or removal of the last recovery administrator |
| Academic reviewer | Curriculum versions, evidence, planned versus verified coverage and overdue reviews | Publish curriculum, return incomplete evidence and verify eligible submissions | No self-review or overwriting historical editions |
| Exams officer | Exam windows, attempt history, draft marks and exceptions | Set dates, review corrections and publish authorized results | Preserve revisions. Never silently change a published grade. |
| Credential officer | Eligibility checks, exclusions, issuance jobs and verification history | Preview a cohort, issue, revoke or replace with a reason | Missing policy or unresolved holds block automatic issuance |
| CRM manager | Authorized pipelines, source, owner, next action and overdue tasks | Assign leads, review routing and compare conversion | No arbitrary admitted or active status |
| Partner reviewer | Franchise applications, location checks and authorized documents | Request revisions, approve or reject the current version | Approval alone does not activate a center |
| Finance · conditional | Approved franchise fees, agreement evidence and exceptions | Reconcile flat-fee evidence within delegation | Student collection and refund rules remain undecided |
| CMS editor and publisher | Drafts, current website, media rights and revision history | Editor prepares and submits. Independent publisher returns, releases or restores. | Drafts stay private. Neither role changes enrollment records. |
| Audit and IT | Authorized event logs, access changes, service health and incident references | Investigate exceptions and coordinate recovery | Audit access is read-only. Operational changes need separate permission. |

## Screen specifications

### Network and branch detail

Search by partner, branch code, region and status. Each detail page has Summary, License, People, Batches, Performance and History tabs filtered by permission. Show linked agreements and renewal reminders. Preview impacted learners and pending awards before pausing a center. Keep geography data-driven.

### People and organization

Directory columns include employee number, name, employer, work contact, manager, department, designation, work location and status. Search duplicates before creating a draft. Keep partner employment distinct from HQ employment.

1. Select employer and assign reporting line, title and effective dates. Reject a reporting cycle.
2. Add specific locations and role grants. Preview exactly which records and actions become available at each location.
3. Resolve conflicts before sending an invitation. Activation requires verified acceptance.
4. On promotion, transfer or temporary cover, show access gained, access lost and open tasks. End previous access on the effective date.
5. On suspension, revoke sessions and pending invitations immediately. Assign a replacement for batches, reviews and follow-ups. Keep original authorship.

### CRM and franchise onboarding

Keep separate student and partner queues. Show source, owner, last interaction, consent, due time and history. Route unmatched student enquiries to HQ. Review shared contact matches manually without exposing private notes. Read the partner application’s own version before review. Confirm agreement, fee and license evidence separately.

### Academic review and issuance

Filter submissions by center, age, course edition and status. Compare required topics with evidence and reviewer history. Return gaps with a reason. Before issuing, show eligible and excluded learners with reasons. Recheck completion, attendance, published results, verification and holds. Retry failed items only after reconciliation.

### Website and media

Preview desktop and mobile pages. Use catalog references for course facts and center availability. Check alt text, usage rights, video captions and repeated prominent media. Restore a reviewed revision without losing the intervening history.

### Reports and dashboards

- Active enrollment counts confirmed active records. Exclude enquiries and pending applications.
- Coverage variance equals actual coverage minus planned coverage in percentage points. Label submitted and verified figures separately.
- Count student conversions from confirmed admissions and partner conversions from activated operations. Never combine the funnels.
- Restrict exports to approved fields and scope. Include filters, generation time and actor in the audit record.

## Acceptance checks

- [ ] A director can inspect authorized trends without gaining private record access.
- [ ] A promotion preview shows the correct access before and after its effective date.
- [ ] A partner review based on an outdated version cannot overwrite a newer decision.
- [ ] Retrying a partial issuance job cannot create two valid credentials for one enrollment and award type.
- [ ] Unpublishing a course leaves past enrollment and credential history intact.<br /><b>Coverage</b> — FR-01–04, FR-07–13, FR-16–29, FR-31–49.

