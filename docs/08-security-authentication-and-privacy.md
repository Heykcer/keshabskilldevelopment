# 8. Security, Authentication & Privacy

**KSDF · Engineering draft · 19 December 2026**
Source: [2. System Architecture and Tech Stack Design — V4](./02-system-architecture-and-tech-stack-design-v4.md)
[KSDF-Admissions.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-e23a9893490c8191a80459e1881bfdfe_883bf05758888191b07a1be8849e601e&account_id=personal)

## Current boundary

The local demo binds to loopback. Its server-side token represents one seeded employee. Anyone with local web access can act as that employee. Do not expose it through a public tunnel or enter real student data.

## Proposed production controls

- **Identity** — verify account ownership, require MFA for staff, record credential enrollment and recovery events. Revoke active sessions on suspension and suspected compromise.
- **Session** — issue short-lived access credentials. Rotate refresh credentials, retain digests and detect reuse. Protect cookie-based writes with CSRF validation. Clear restricted data on logout or scope loss.
- **Authorization** — enforce resource and branch checks on every read, mutation, export and replay. Refuse self-grants. Separate review and publication privileges.
- **Uploads** — quarantine new files, check type and size, scan before release and issue expiring private links after authorization. Keep public CMS media separate from evidence and certificates.
- **Database** — separate migration ownership from runtime permissions. Restrict privileged functions to trusted callers. Do not permit general table writes that bypass admission locks.
- **Public endpoints** — limit requests, validate input and return minimal verification results. Keep certificate lookup disabled until HQ approves disclosure fields.

## Data handling register

- Student identity, guardian contacts and academic records — restrict to the authorized learner or staff purpose. Record guardian consent and revocation separately.
- CRM contacts and partner evidence — keep communication preferences by purpose. A shared phone number is insufficient evidence to merge two people.
- Staff and audit records — separate HR access from activity review. Keep credentials, tokens, uploaded documents and full contact details out of logs.

## Incident checklist

1. Assign an incident lead. Restrict the affected route and revoke compromised access.
2. Preserve redacted evidence, record affected records and identify the exposure window.
3. Escalate to the designated company contact for notification decisions. Record containment and recovery times.
4. Verify corrective tests before reopening. Assign corrective actions and review dates.

## Release blockers

- [ ] Confirm retention, minors’ access, deletion, export and appeal policies.
- [ ] Demonstrate session invalidation, branch isolation, recovery and secret rotation.
- [ ] Review access logs, backup permissions and external providers with HQ.
