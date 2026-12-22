# Agents.md — KSDF Platform

This file defines the workspace context, architecture rules, and task guidelines for AI agents working in this repository.

## Project Overview
**Keshab Skill Development Foundation (KSDF)** training, admissions, and operations platform.
- **Documentation:** All product, architecture, database, RBAC, and API specs live in `docs/`.
- **Roadmap:** Follow `docs/13-implementation-roadmap-and-release-gates.md` in order (currently transitioning from Phase 0 to Phase 1).

## Completed Tasks
- Imported all 15 KSDF Notion specification pages into `docs/` and all 10 V5 Handbook chapters into `docs/v5/`.
- Recreated `docs/13-implementation-roadmap-and-release-gates.md` for a from-scratch Next.js + Express.js build.
- Implemented **Phase 0 (Foundation & Infrastructure)**:
  - Monorepo workspace (`package.json`, `.env.example`, `.gitignore`, `contracts/`, `ops/`).
  - Express + TypeScript + Zod API (`apps/api`) with `GET /ready` database health check.
  - Next.js App Router web app (`apps/web`).
  - PostgreSQL core schema (`db/001_core.sql`) and migration runner (`db/migrate.mjs`).
- Implemented **V5 Sprint A + B3/C2/D2/D3 Fixes** (25/25 API tests passing):
  - **A1:** Cookie + Bearer session continuity (`requireAuth`, `/login`, `/register`, `/refresh`, `/logout`) and `401` redirect to `/login` on `/student`, `/branch`, `/hq`.
  - **A2:** Numbered-only SQL migrations in `db/migrate.mjs` (excluding `seed.sql`).
  - **A3 / E2:** Server-side RBAC & branch/HQ scope enforcement (`admissions.ts`, `portal.rbac.test.ts`).
  - **B3:** Live `/courses`, `/courses/[slug]`, and `/centers` wired to `/api/v1/public/*` with fallback.
  - **C2:** `Awaiting Batch` (zero seat consumption) + `requestKey` idempotency on `POST /api/v1/admissions/admit`.
  - **D2 / D3:** Published-only student results (`/api/v1/student/me/results`) and public certificate verification tests (`/api/v1/public/verify/:code`).

## Remaining Tasks (V5 Roadmap — `docs/v5/10-testing-deployment-and-implementation-roadmap-v5.md`)
- **A2 (Live DB check):** Run `db/migrate.mjs` twice on a clean PostgreSQL instance to verify idempotency and `pgcrypto` compatibility.
- **B1–B2 (Network & Staff):** Partner approval, agreements, site readiness, and scoped employee assignment.
- **C1 & C3 (Intake & Seats):** Inquiry-to-CRM-to-application conversion, seat holds, transfers, and fee status history.
- **D1–D3 (Academics & Credentials):** Teacher attendance & progress, external marks & review, and PDF credential generation.
- **E1–E3 (Workforce & Support):** Employer-specific HR/leave/exit, network flags/licences, and HQ-restricted support tickets (`T22`).
- **F1–F3 (Controlled Pilot):** Full 22-journey (`T01–T22`) browser E2E, load/accessibility/backup-restore drills, and pilot sign-off.

## Tech Stack & Structure
- **Monorepo:** npm workspaces (`apps/web`, `apps/api`, `db/`, `contracts/`, `ops/`).
- **Web (`apps/web`):** Next.js (App Router), React, TypeScript.
- **API (`apps/api`):** Express, TypeScript, Zod, `pg` (PostgreSQL).
- **Database (`db/`):** PostgreSQL 16 with raw SQL migrations (`db/migrate.mjs`).

## Agent Rules
1. **Source of Truth:** Always check `docs/` before designing new tables, endpoints, or permissions.
2. **Modular Monolith:** Keep business logic in `apps/api`. Never duplicate admission, RBAC, or state-machine logic in `apps/web`.
3. **Database & Migrations:** Add sequential SQL files in `db/` (e.g., `002_*.sql`). Never modify already-applied migrations.
4. **Validation & Auth:** Validate all API inputs with Zod. Enforce server-side authorization and branch/resource scopes on every protected route.
5. **Commands:**
   - Install: `npm install`
   - Migrate DB: `npm run db:migrate`
   - Run API: `npm run dev:api`
   - Run Web: `npm run dev:web`
   - Build all: `npm run build`

## Development Guidelines
- **Frontend Modularity:** Keep page routes thin (`apps/web/src/app/<portal>/page.tsx`) and place tab/section components under `apps/web/src/components/portal/<portal>/` or `apps/web/src/components/home/`.
- **Styling:** Use Concept E tokens (`#faf8f2` ivory, `#061c42` navy, `#00604d` emerald, `#ffb518` saffron), `44px` minimum touch targets, and `:focus-visible` outlines.
- **Backend & Security:** Validate all inputs with Zod, enforce `requireAuth` + time-bound `memberships` scopes, never hardcode secrets, and log sensitive mutations to `audit_events`.
- **Verification Gate:** Before finishing any task, run `npm --workspace=apps/api run build`, `npm --workspace=apps/api test`, and `npm --workspace=apps/web run build`.
