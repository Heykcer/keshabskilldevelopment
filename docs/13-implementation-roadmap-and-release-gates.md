# 13. Implementation Roadmap & Release Gates

**KSDF · Engineering draft · 19 December 2026**
Reference: [1. Problem Analysis and Product Requirements — V4](https://app.notion.com/p/43b334c15d1c8170ab77f97501975450)
Attachment: `KSDF-Admissions.zip`

## Baseline

The local branch admission flow is working with synthetic data. The 114-operation API file describes the planned platform. One contracted operation is connected end to end. The ten engineering pages document implementation work and proposed controls.

## Delivery order

### 1 · Identity and authorization

- [ ] Implement sign-in, recovery, staff MFA, membership evaluation and revocation. Replace the fixed demo identity.
- [ ] Approve the employee roster and scope rules. Pass cross-branch and suspended-account tests.

### 2 · Public website and managed catalog

- [ ] Implement homepage, course list, details, centers, CMS revision review and enquiry receipts. Use approved copy and unique media.
- [ ] Confirm that zero offerings, multiple regions and new categories work without a frontend deployment for each data change.

### 3 · Student and branch operations

- [ ] Build student applications, withdrawal, queue review, batch creation and timetable validation. Confirm admission policy before live use.
- [ ] Implement attendance, teacher assignment, transfers and progress history. Repeat concurrency tests across multiple batches.

### 4 · HQ, employees and CRM

- [ ] Add partner onboarding, licensing, staff invitations, handovers and scoped oversight. Keep student and franchise pipelines separate.
- [ ] Implement follow-ups, escalation, activity history and conversion from authoritative events.

### 5 · Assessments and credentials

- [ ] Approve thresholds, makeup policy, fee effects and disclosure rules. Build reviewed results, eligibility checks and verifiable certificates.
- [ ] Demonstrate duplicate prevention, replacement, revocation and recovery of issued documents.

### 6 · Controlled release

- [ ] Approve privacy, guardian access, retention, communications, pilot volume and hosting budget.
- [ ] Pass load, accessibility, security and independent restore tests. Name the incident owner and rollback reviewer.
- [ ] Start with approved pilot branches. Expand only after reviewing errors, support demand and recovery evidence.

## Decision register

HQ owns business rules and staff delegation. Engineering owns technical evidence and failure handling. The product owner records release acceptance. No dates, named employees or paid services are assumed. Keep the nine sign-off decisions on the V4 requirements page as the authoritative checklist.
