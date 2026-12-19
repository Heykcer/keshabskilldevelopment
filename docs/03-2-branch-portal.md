# 3.2 Branch Portal — Features, UX & Permissions

**Design specification · Proposed** — Only the synthetic admission workflow is connected end to end.
[1. Problem Analysis and Product Requirements — V4](./01-problem-analysis-and-product-requirements-v4.md) · [5. Authorization, RBAC & Permission Matrix](./05-authorization-rbac-and-permission-matrix.md)

## Who uses this portal

The branch is the operational boundary. One employee can hold several duties across named locations. Always show the selected center and effective role. Switching centers clears the queue, selected students, drafts tied to the prior scope and cached exports. Warn about unsaved changes first.

## First screen · /branch

- **Desktop** — center switcher and scoped search across the top. Sidebar groups Today, CRM, Admissions, Students, Batches, Teaching, Exams, People and Reports. Put urgent tasks above charts. Open a selected queue row in a side panel with its history, reason and next permitted action.
- **Mobile** — Today, Tasks, Schedule and More. Teachers get a prominent Take attendance button. Counselors get Follow-ups. Use one learner per row, sticky Save and a visible unsaved count.
- **Visual design** — white work surfaces, navy headings and emerald primary actions. Show status in words with an icon. Use amber for due work and reserve red for blocking exceptions. Avoid wide tables on phones.

## Roles and landing views

These are proposed duties. The owner, administrator and teacher follow V4. Additional job titles are optional bundles of permissions.

| Responsibility | First view and visible records | Can do with a grant | Restricted |
| --- | --- | --- | --- |
| Franchise owner | Authorized centers, license status, utilization, staff and overdue work | Manage local operations, review admissions, authorize local transfers and delegated staff changes | Cannot approve own evidence, grant HQ permissions or issue awards |
| Manager or branch administrator | Selected center’s queue, roster and exceptions | Review applications, coordinate schedules and resolve assigned work | No automatic owner, grading or finance authority |
| Counselor | Assigned student leads, preferences, contact history and due tasks | Log walk-ins, contact permitted leads, schedule follow-ups and link applications | No franchise pipeline, HQ notes or manual conversion to admitted |
| Coordinator | Rooms, capacity, teacher availability and session calendar | Set up approved batches, assign instructors and schedule sessions | No curriculum publication or result release |
| Teacher | Assigned batches, rosters, topics and attempts | Record attendance, submit evidence and marks, respond to returned work | No unrelated classes, independent verification or publication |
| Accounts staff · conditional | Approved fee references and reconciliation exceptions | Record authorized evidence only after fee policy is decided | Hide payment collection, refunds and student financial records by default |

## Screens and controls

| Screen | Information displayed | Actions and rules |
| --- | --- | --- |
| Today | Due follow-ups, approved candidates, current sessions, missing attendance and returned evidence | Open the filtered work list. Show the last refresh time. A missing permission hides the entire widget. |
| CRM | Lead owner, source, course interest, permitted channel, last contact and next action | Record enquiry, flag duplicates, add a note and schedule a task. Managers assign within scope. Keep list view primary. Kanban is optional. |
| Admissions | Registration reference, status, course, batch, seats and current version | Approve, waitlist or reject with reason. Confirm seat only when policy, grant, branch, course and capacity permit. |
| Student record | Approved profile fields, current placement, academic timeline and transfer status | Request corrections or transfer. Protect prior branch notes. Withdrawal and re-entry preserve history. |
| Batches and rooms | Edition, delivery mode, dates, teacher, room, capacity and conflicts | Schedule against a published edition. Require room for offline and hybrid classes. Block teacher and room overlap. |
| Classroom | Session date, eligible roster, attendance status and topics | Mark present, absent or excused. Require a correction reason. Cancel explicitly. Submit topic evidence for HQ review. |
| Assessments | Exam window, attempt, maximum marks and submission status | Schedule within the approved window. Record marks or absence. Link makeup attempts and preserve earlier submissions. |
| Review and credentials | Returned evidence, reasons, eligibility blockers and issued status | Correct and resubmit. Escalate holds. No direct result publication or credential issuance. |
| Staff | Work identity, location, assignments, current duties and invitation status | Invite within delegation, reassign classes and hand over open work. Preserve historical authorship. |
| Reports | Enrollment, attendance, schedule variance and aging queues for authorized branches | Filter by course, batch and dates. Export only with separate permission and record the filters. |

## Critical interaction · confirm the last seat

1. Open an approved registration. Display the candidate, selected center, course, batch and current capacity together.
2. Present a confirmation summary. Keep live admission disabled pending the company decision. The synthetic demo permits this step.
3. On success show enrollment reference and refresh the roster. A committed enrollment updates CRM through an event.
4. On a full batch retain the approved application and offer another eligible batch. A stale version requires reloading before a new decision. Reuse the original request key after an uncertain response.

## Closure and exception handling

A paused or expired center blocks new registrations and award requests. Display the restriction and escalation contact. A local move needs owner approval. An inter-branch transfer goes to HQ. Keep the old placement until the approved effective date.

## Acceptance checks

- [ ] Two staff members competing for the last seat receive one success and one conflict.
- [ ] A teacher with a direct link to another batch receives no roster or file.
- [ ] A counselor cannot read a franchise lead through a shared contact.
- [ ] Removing an instructor revokes access and leaves their earlier attendance history intact.

**Coverage** — FR-02–10, FR-14–22, FR-24–25, FR-28, FR-30–38, FR-40, FR-42–49.
