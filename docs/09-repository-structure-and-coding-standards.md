# 9. Repository Structure & Coding Standards

**KSDF · Engineering draft · 19 December 2026**
Source: [2. System Architecture and Tech Stack Design — V4](./02-system-architecture-and-tech-stack-design-v4.md)
[KSDF-Admissions.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-e23a9893490c8191a80459e1881bfdfe_883bf05758888191b07a1be8849e601e&account_id=personal)

## Working baseline

The downloadable demo uses npm workspaces and package-lock.json. Use npm ci for reproducibility. The earlier pnpm recommendation remains an option for a planned migration. Avoid maintaining two lockfiles.

## Where changes belong

- `apps/web/app` — Next.js App Router views, layouts and server actions. Keep privileged credentials on the server. Render explicit pending, unavailable, denied and empty states.
- `apps/api` — Express, TypeScript, Sequelize queries and input guards. Derive the actor from the authenticated context. Use parameterized SQL.
- `db` — ordered PostgreSQL migrations. Keep demo fixtures isolated. Add a new migration for released changes and document backfill and rollback.
- `contracts` — OpenAPI, dictionary, proposed roles and workflows. Update the contract and affected consumers in one review.
- `ops` — isolated verification and web smoke tests. Never point destructive tests at operational data.

## Module pattern for new work

Group routes, validation, authorization, service logic, persistence and tests by domain. Keep the modular monolith. Admissions owns seat allocation. CRM consumes the committed event. No second implementation of admission logic in the browser or CRM.

## Pull request checklist

- [ ] Link a requirement and specify the account, scope and expected outcome.
- [ ] Include input guards, denied-access coverage and a stale-write or retry case where applicable.
- [ ] Explain schema compatibility, rollback, logs and operational impact.
- [ ] Run clean install, type checking, build and isolated database tests. Record any skipped checks.
- [ ] Verify keyboard operation, mobile behavior, error recovery and approved media.

## Suggested three-person review model

One contributor owns the feature, another reviews the contract and permissions, and a third verifies integration and release evidence. Rotate responsibilities. Changes to grants, credentials and award issuance require independent review.
