# 02 · System Architecture & Tech Stack — V5

## 1. Architecture Style
**Modular Monolith** with clear separation between:
- **Web Frontend (`apps/web`):** Next.js App Router, React, TypeScript, CSS Modules (`Concept E` design tokens).
- **API Backend (`apps/api`):** Express.js, TypeScript, Zod validation, `pg` (PostgreSQL 16).
- **Database (`db/`):** Sequential raw SQL migrations (`001_core.sql`, `002_*.sql`, ...).
- **Contracts (`contracts/`):** OpenAPI specification (`KSDF-Platform-API.openapi.yaml`) and permission matrices.

## 2. Tech Stack
| Layer | Technology |
| :--- | :--- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript |
| Styling | CSS Modules + Concept E tokens (`#faf8f2`, `#061c42`, `#00604d`, `#ffb518`) |
| Backend | Node.js 22, Express 4, TypeScript, Zod |
| Database | PostgreSQL 16 (`pg` driver, raw SQL) |
| Auth | JWT in HTTP-only cookies + time-bound `memberships` RBAC |

## 3. Core Architectural Rules
1. **Business Logic in API:** All state machines, RBAC checks, and calculations live in `apps/api`. `apps/web` is strictly presentation and user interaction.
2. **Thin Route Handlers:** `apps/web/src/app/<portal>/page.tsx` delegates to modular components under `apps/web/src/components/portal/<portal>/`.
3. **Database Migrations:** Never modify already-applied SQL migrations. Always add sequential `00N_*.sql` files.
4. **Auditability:** Sensitive mutations (role changes, fee approvals, certificate issuance, branch approvals) write to `audit_events`.
