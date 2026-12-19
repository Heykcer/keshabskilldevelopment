# 12. Monitoring, Reliability & Disaster Recovery

**KSDF · Engineering draft · 19 December 2026**
Source: [2. System Architecture and Tech Stack Design — V4](./02-system-architecture-and-tech-stack-design-v4.md)
[KSDF-Admissions.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-e23a9893490c8191a80459e1881bfdfe_883bf05758888191b07a1be8849e601e&account_id=personal)

## Evidence and targets

The local API exposes `GET /ready` on port 4100. It checks database access. External monitoring, alert delivery, standby failover and background processing are pending.

- Availability target — 99.5% monthly for each portal. Measure externally and record outages separately.
- Recovery point target — at most 24 hours of lost changes with verified daily backups, or one hour with validated point-in-time recovery.
- Recovery time target — restore service within four hours. Measure from disruption through functional verification.

## Proposed alerts and response

- **Readiness failures** — check database connections, recent deployments and capacity. Stop routing to unhealthy instances.
- **Elevated latency or failures** — compare reads and writes by route. Inspect lock waits, pool pressure and slow queries. Preserve admission integrity during overload.
- **Oldest undelivered event** — inspect worker and queue health. Use up to three total attempts for transient failures. Reconcile uncertain delivery before replay.
- **Failed backup or replication lag** — alert the recovery owner. Identify the last recoverable point and suspend risky changes.
- **Unexpected access or bulk exports** — restrict affected credentials and start incident review.

## Recovery drill

1. Record incident start, last known good transaction and selected restore point. Stop conflicting writes.
2. Restore PostgreSQL and versioned private files into isolation. Keep outbound messages disabled.
3. Compare enrollments, placements, certificates, audit events and undelivered work. Check a sample of file digests and permissions.
4. Test sign-in, branch isolation, admission, results and verification before switching traffic. Prevent concurrent writers on the old primary.
5. Record actual lost time, restoration duration, discrepancies, operator and reviewer. Rehearse monthly and after major migration changes.

## Current gap

The verified same-server restore checked four admission tables only. A full drill must simulate loss of the original environment. Independent encrypted storage, backup retention, alert contacts and recovery spending await approval.
