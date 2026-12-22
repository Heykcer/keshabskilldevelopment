# 07 · API Contracts (Draft 4) — V5

## 1. Base URL & Conventions
- Prefix: `/api/v1`
- Validation: All request bodies, query params, and path params validated with **Zod**.
- Auth: HTTP-only cookie (`ksdf_token`) + `Authorization: Bearer` fallback.

## 2. Endpoint Groups
- **Health:** `GET /ready`
- **Auth:** `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- **Public:** `GET /public/courses`, `GET /public/courses/:slug`, `GET /public/centers`, `GET /public/verify/:serial`, `POST /public/inquiries`, `POST /public/applications`, `POST /public/partners`
- **Student:** `GET /student/dashboard`, `GET /student/applications`, `GET /student/learning`, `GET /student/schedule`, `GET /student/attendance`, `GET /student/exams`, `GET /student/results`, `GET /student/certificates`
- **Branch:** `GET /branch/dashboard`, `GET /branch/inquiries`, `PATCH /branch/inquiries/:id`, `GET /branch/applications`, `PATCH /branch/applications/:id/status`, `GET /branch/batches`, `POST /branch/attendance`, `POST /branch/assessments/:id/results`
- **Head Office (HQ):** `GET /hq/dashboard`, `GET /hq/branches`, `GET /hq/branches/:id/students`, `POST /hq/courses`, `PATCH /hq/partners/:id`, `GET /hq/audit-events`
