# 08 · Security & Privacy — V5

## 1. Authentication & Session Security
- Passwords hashed with `bcrypt` / `argon2` (never stored in plaintext).
- `JWT_SECRET` required via environment variables; never hardcoded.
- HTTP-only, `SameSite=Lax` cookies for browser sessions.

## 2. Authorization & Isolation
- Server-side RBAC on every protected endpoint; never trust client-supplied `branch_id` or `user_id` without membership verification.
- Cross-branch access strictly blocked for non-HQ roles.

## 3. Input Validation & Rate Limiting
- Strict Zod schemas on all `POST`/`PATCH`/`PUT` endpoints.
- Rate limiting on `/auth/login` and public submission endpoints (`/public/inquiries`, `/public/applications`).

## 4. Audit Logging
- All sensitive mutations record `actor_id`, `action`, `target_type`, `target_id`, and `created_at` in `audit_events`.
