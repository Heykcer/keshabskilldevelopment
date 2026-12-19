# 3.1 Student Portal — Features, UX & Permissions

**Design specification · Proposed** — Student screens are planned.
[1. Problem Analysis and Product Requirements — V4](./01-problem-analysis-and-product-requirements-v4.md) · [5. Authorization, RBAC & Permission Matrix](./05-authorization-rbac-and-permission-matrix.md)

## Who uses this portal

Applicants, active learners and former learners share one verified account. The active enrollment selector changes the course, center, batch and curriculum edition together. An applicant can track an application before a seat exists.

## First screen · /student

**What should I do next?** Give one action priority. Show the next class for an enrolled learner, the latest decision for an applicant or the latest released record for a graduate.

- **Desktop** — fixed left navigation for Home, Applications, My learning, Schedule, Attendance, Exams, Results, Certificates and Help. Top bar contains the course selector, notifications and profile. Main column shows the next action and topic progress. Right rail shows upcoming dates and notices.
- **Mobile** — Home, Learn, Schedule, Records and More in the bottom bar. Records groups attendance, results and certificates. Place pending applications first on Home. Open details as full screens with a back link and preserved filters.
- **Visual design** — navy text, ivory canvas and green verified indicators. Use a compact educational illustration only on welcome and empty screens. Show a date, time and location above decorative content. Keep the layout stable across visits.

## Screen and action matrix

| Screen | What the learner sees | Allowed actions | Limits and feedback |
| --- | --- | --- | --- |
| Account | Own verified contact details, student number and security settings | Verify email, recover access, request name or contact corrections | Show pending changes separately. Identity merges require review. |
| Courses and centers | Published courses, active centers and current availability | Filter by interest and location, inspect details, apply | Recheck availability on submit. If empty, offer a general enquiry. |
| Applications | Reference, preferred center, submission date, status and public reason | Track or withdraw a pending, waitlisted or approved application | Confirm withdrawal. Approval alone does not reserve a seat. |
| My learning | Enrolled course, edition, ordered modules, topics and verified coverage | Expand topics and inspect available learning materials | No self-marking or teacher evidence edits. Show externally submitted work separately from verified progress. |
| Schedule | Upcoming sessions, room or approved link, teacher, local time and cancellations | Switch day or week and open class details | Retain cancelled entries with a clear label. Never count them as absences. |
| Attendance | Own session history, attended count and eligible total | Filter by month and raise a discrepancy through support | Display unavailable when no eligible sessions exist. No direct edits. |
| Exams | Own schedule, permitted window, venue and linked makeup attempts | Inspect instructions and report a scheduling issue | Scheduling and attempt limits belong to authorized staff. |
| Results | Published score, maximum, outcome and revision date | Read released results and request a review through support | Hide draft marks, internal comments and other learners. |
| Certificates | Own issued credentials, issue date, code and validity | Download the authorized current PDF and inspect replacement status | Never offer issuance or editing. Explain revoked or replaced status. |
| Notices and help | Relevant announcements and own case references | Open notice, contact support and follow a request | Never expose internal CRM notes. Delivery channels require approval. |

## State-driven journeys

```mermaid
flowchart TD
    A[Verified account] --> B{Enrollment exists?}
    B -->|No| C{Open application?}
    C -->|No| D[Explore courses]
    C -->|Yes| E[Track decision]
    D --> E
    E -->|Seat confirmed| F[Learning home]
    B -->|Yes| F
    F --> G[Class and attendance]
    F --> H[Released results]
    H --> I[Issued credentials]
```

### Example · application approved

Show “Your application is approved. Your center will confirm a batch and seat.” Keep Track application visible. Only show a timetable after the relevant placement is confirmed.

### Example · transfer or closure

Show the new center from the effective date and preserve prior attendance under its original placement. A paused center must not remove access to previously published records. Re-enrollment adds a new record to the existing account.

## What stays private

No peer directory, staff files, sales notes, reviewer comments or draft results. Changing an ID or opening a copied download link must never reveal another learner’s record. Guardian access is a later permission-based feature.

## Acceptance checks

- [ ] A first-time applicant can complete the full application on a narrow screen without horizontal scrolling.
- [ ] A waitlisted applicant sees no active seat. A confirmed learner sees the correct batch after refresh.
- [ ] Switching enrollment changes every dependent panel and clears stale downloads.
- [ ] A withdrawn learner retains authorized published history. A copied peer link returns no personal data.

**Coverage** — FR-01–02, FR-05–11, FR-13–14, FR-17–19, FR-23, FR-25–26, FR-29–30, FR-40.
