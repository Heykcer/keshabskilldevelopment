# 05 · Roles, Permissions & Authority — V5

## 1. Role Hierarchy
1. **`hq_admin`:** Global scope (`branch_id IS NULL`). Full access to all branches, courses, partnerships, certificates, and audit logs.
2. **`branch_manager`:** Scoped to assigned `branch_id`. Manages branch staff, admissions, batches, fees, and local reporting.
3. **`counselor`:** Scoped to assigned `branch_id`. Manages inquiries, applications, and student onboarding.
4. **`instructor`:** Scoped to assigned `branch_id` (and assigned batches). Marks attendance, conducts assessments, and enters grades.
5. **`student`:** Scoped to own `user_id`. Views own applications, schedule, attendance, results, and certificates.

## 2. Membership Enforcement
- Every protected API route uses `requireAuth` middleware to verify the JWT and load active `memberships` (`valid_from <= NOW() AND (valid_until IS NULL OR valid_until > NOW())`).
- Branch-scoped routes verify `req.membership.branch_id === targetBranchId` unless the user holds `hq_admin`.
- Staff UI in `/branch` dynamically adapts tabs and actions based on the active role (`branch_manager`, `counselor`, `instructor`).
