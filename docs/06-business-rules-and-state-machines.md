# 6. Business Rules & State Machines

**KSDF · Engineering draft · 19 December 2026**
Source: [1. Problem Analysis and Product Requirements — V4](./01-problem-analysis-and-product-requirements-v4.md)
[KSDF-Admissions.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-e23a9893490c8191a80459e1881bfdfe_883bf05758888191b07a1be8849e601e&account_id=personal)

## Admission

Branch-led activation is a proposal pending HQ approval. Only the synthetic fixture enables it. If HQ requires approval, add an explicit recorded decision before activation.

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Waitlisted
    Pending --> Approved
    Pending --> Rejected
    Pending --> Withdrawn
    Waitlisted --> Approved
    Waitlisted --> Rejected
    Waitlisted --> Withdrawn
    Approved --> Withdrawn
    Approved --> Admitted : Seat committed
```

A full batch leaves the application approved. An admitted learner needs an exit or transfer workflow. Never turn a withdrawal into a deletion of academic history.

## Decision rules by workflow

- **Transfer** — request destination and effective date. Local moves require delegated approval. HQ reviews cross-branch moves. Lock both batches in consistent ID order, check eligibility and capacity, close the old placement and create the new one atomically.
- **Attendance** — capture one status per placement per session. Reject conflicting entries. Record the correction reason and actor. Recompute affected eligibility.
- **Examination** — scheduled attempts become completed or absent pending makeup. Reschedule through a linked attempt. A reviewed revision becomes visible only after publication.
- **Certificate** — eligibility must be current at issuance. Duplicate requests reuse the valid award. Record replacement or revocation and preserve verification history.
- **Student CRM** — enquiry, counseling and application are separate from enrollment. Only a committed enrollment event can mark a lead admitted.
- **Partner CRM** — pending applications may be approved, rejected or returned. Resubmission requires a new version. Activation needs approved agreement, fee and licensing evidence.
- **Employee** — invitation, acceptance, assignment, suspension and exit. On suspension revoke access immediately. Reassign pending work separately.
- **Content** — draft, review, return or publish. Keep the last published revision visible during review. Restore through an audited decision.

## Policy decisions still open

HQ must confirm licensing scope, admissions authority, fee effects, attendance and grading thresholds, makeup deadlines, guardian disclosure, retention and escalation. Until then use synthetic cases and disable affected live transitions.
