# Agents.md — KSDF Platform

This file defines the workspace context, architecture rules, and task guidelines for AI agents working in this repository.

## Project Overview
**Keshab Skill Development Foundation (KSDF)** training, admissions, and operations platform.
- **Documentation:** All product, architecture, database, RBAC, and API specs live in `docs/`.
- **Roadmap:** Follow `docs/13-implementation-roadmap-and-release-gates.md` in order (currently transitioning from Phase 0 to Phase 1).

## Completed Tasks
- Imported all 15 KSDF Notion specification pages into `docs/`.
- Recreated `docs/13-implementation-roadmap-and-release-gates.md` for a from-scratch Next.js + Express.js build.
- Implemented **Phase 0 (Foundation & Infrastructure)**:
  - Monorepo workspace (`package.json`, `.env.example`, `.gitignore`, `contracts/`, `ops/`).
  - Express + TypeScript + Zod API (`apps/api`) with `GET /ready` database health check.
  - Next.js App Router web app (`apps/web`).
  - PostgreSQL core schema (`db/001_core.sql`) and migration runner (`db/migrate.mjs`).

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
