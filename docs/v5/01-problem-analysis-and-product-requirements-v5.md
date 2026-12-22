# 01 · Problem Analysis & Product Requirements — V5

## 1. Executive Summary
**Keshab Skill Development Foundation (KSDF)** is a registered Section 8 non-profit skill development organization headquartered in **Jajpur, Odisha**. KSDF delivers practical, job-oriented training across local centers and partner hubs.

The KSDF Platform V5 unifies:
- **Public Website (`/`):** Course discovery, center finder, verification, and inquiry/application submission.
- **Student Portal (`/student`):** Applications, learning modules, schedule, attendance, exams, results, and certificates.
- **Branch Portal (`/branch`):** Center-level admissions, batch management, attendance, assessments, and fee collection.
- **Head Office Portal (`/hq`):** Network-wide governance, course/curriculum standards, partner approvals, compliance, and analytics.

## 2. Problem Statement
1. **Fragmented Admissions:** Inquiries via paper/WhatsApp lead to dropped leads and inconsistent fee/seat tracking.
2. **Unverified Certificates:** Employers cannot easily verify authenticity of KSDF certificates.
3. **Lack of Branch Visibility:** Head Office lacks real-time visibility into branch attendance, batch capacity, and assessment outcomes.
4. **Inconsistent Curriculum:** Branches need standardized syllabi, module plans, and assessment rubrics controlled by HQ.

## 3. Product Goals
- **Single Source of Truth:** Centralized PostgreSQL database with strict RBAC and branch-scoped memberships.
- **Transparent Admissions:** End-to-end funnel from `Inquiry` -> `Application` -> `Fee/Seat Confirmation` -> `Enrollment`.
- **Verifiable Credentials:** Public `/verify` endpoint backed by cryptographic/unique certificate serials.
- **Operational Governance:** Role-tailored views for Branch Managers, Counselors, Instructors, and HQ Admins.

## 4. Target Personas
- **Prospective Learner / Parent:** Discovers courses, checks center availability, submits inquiries/applications.
- **Enrolled Student:** Tracks classes, attendance, exam schedules, results, and downloads certificates.
- **Branch Staff (Manager / Counselor / Instructor):** Manages daily operations, admissions, attendance, and grading.
- **Head Office Admin / Leadership:** Oversees all branches, approves partnerships, publishes courses, and audits compliance.

## 5. Success Metrics
- 100% of admissions tracked digitally from inquiry to seat confirmation.
- Sub-2-second public certificate verification.
- Zero unauthorized cross-branch data access.
