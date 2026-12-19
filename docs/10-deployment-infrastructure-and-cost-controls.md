# 10. Deployment, Infrastructure & Cost Controls

**KSDF · Engineering draft · 19 December 2026**
Source: [2. System Architecture and Tech Stack Design — V4](./02-system-architecture-and-tech-stack-design-v4.md)
[KSDF-Admissions.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-e23a9893490c8191a80459e1881bfdfe_883bf05758888191b07a1be8849e601e&account_id=personal)

## Environment plan

- **Local** — existing hardware, Node 24, PostgreSQL 16, npm workspaces. Synthetic records only. No paid infrastructure was provisioned.
- **Shared demo** — proposed only. The current Next.js page uses a server action and dynamic rendering. A static export requires redesigning that flow. Do not upload the current fixed-identity demo to a public host.
- **Staging** — independent database, private files, test mail and controlled staff identities. Rehearse migration, restore and load tests against representative synthetic data.
- **Production** — proposed redundant web and API instances, durable PostgreSQL, separate worker, private object storage, monitored backups and controlled releases. Provision only with budget approval.

## Target topology

```mermaid
flowchart TD
    U[Browser] --> E[Edge]
    E --> W[Next.js replicas]
    E --> A[Express replicas]
    W --> A
    A --> P[PostgreSQL]
    P --> O[Outbox dispatcher]
    O --> Q[Queue]
    Q --> J[Worker]
    J --> S[Private files]
    J --> P
    P --> B[Independent backups]
```

## Deployment procedure

1. Record the release version, approved environment, schema changes and rollback owner.
2. Build once from the lockfile. Validate secrets and network access. Check database connection capacity across all replicas.
3. Take a verified backup and apply compatible migrations. Deploy a limited instance and check readiness.
4. Verify authorization, catalog loading and admission with test data before increasing traffic.
5. On regression stop rollout, revert the application if schema-compatible and reconcile committed writes. Avoid destructive rollback.

## Spending policy

Initial incremental infrastructure target is ₹0. Confirm current provider terms and quotas before a shared demo. At 70% notify the owner, at 85% pause nonessential work and at 95% revert to local fixtures. Require approval before enabling paid capacity. Free hosting carries no project uptime commitment.
