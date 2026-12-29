import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { ALL_HQ_ROLES, requireHqRoles } from "@/server/auth/hqGuard";
import { getAuthUser } from "@/server/auth/session";
import { initModels } from "@/server/db/models";
import { getSequelize } from "@/server/db/sequelize";

export async function getHqDashboard(req: Request) {
  const guard = await requireHqRoles(req, ALL_HQ_ROLES);
  if (!guard.ok) return guard.response;

  const { Membership, Course, Branch } = initModels();
  const sequelize = getSequelize();

  const [memberships, courses, branches, recentAuditEvents, statsRows] =
    await Promise.all([
      Membership.findAll({
        where: { account_id: guard.user.id, active: true },
        attributes: ["role", "branch_id"],
        raw: true,
      }),
      Course.findAll({
        attributes: ["id", "slug", "title", "published"],
        order: [["title", "ASC"]],
        raw: true,
      }),
      Branch.findAll({
        attributes: ["id", "code", "name", "active", "admission_enabled"],
        order: [["name", "ASC"]],
        raw: true,
      }),
      sequelize
        .query(
          `SELECT ae.id, ae.action, ae.target, ae.target_ref, ae.metadata,
                  ae.at_time, a.email AS actor_email
           FROM audit_events ae
           LEFT JOIN accounts a ON a.id = ae.actor
           ORDER BY ae.at_time DESC
           LIMIT 25`,
          { type: QueryTypes.SELECT }
        )
        .catch(() => []),
      sequelize
        .query<{
          enrolled_students: number;
          open_leads: number;
          valid_certificates: number;
          total_audit_events: number;
        }>(
          `SELECT
             (SELECT COUNT(*)::int FROM enrollments) AS enrolled_students,
             (SELECT COUNT(*)::int FROM crm_leads WHERE stage <> 'closed') AS open_leads,
             (SELECT COUNT(*)::int FROM certificates WHERE status = 'valid') AS valid_certificates,
             (SELECT COUNT(*)::int FROM audit_events) AS total_audit_events`,
          { type: QueryTypes.SELECT }
        )
        .catch(() => [
          {
            enrolled_students: 0,
            open_leads: 0,
            valid_certificates: 0,
            total_audit_events: 0,
          },
        ]),
    ]);

  return NextResponse.json({
    user: guard.user,
    roles: guard.roles,
    memberships,
    courses,
    branches,
    recentAuditEvents,
    stats: statsRows[0] ?? {
      enrolled_students: 0,
      open_leads: 0,
      valid_certificates: 0,
      total_audit_events: 0,
    },
  });
}

export async function getHqAuditEvents(req: Request) {
  const guard = await requireHqRoles(req, ["hq_admin", "hq_auditor", "admin"]);
  if (!guard.ok) return guard.response;

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const action = (url.searchParams.get("action") ?? "").trim();
  const limit = Math.min(
    Math.max(Number.parseInt(url.searchParams.get("limit") ?? "50", 10) || 50, 1),
    200
  );
  const offset = Math.max(
    Number.parseInt(url.searchParams.get("offset") ?? "0", 10) || 0,
    0
  );

  const sequelize = getSequelize();
  const events = await sequelize
    .query(
      `SELECT ae.id, ae.action, ae.target, ae.target_ref, ae.metadata,
              ae.at_time, a.email AS actor_email
       FROM audit_events ae
       LEFT JOIN accounts a ON a.id = ae.actor
       WHERE (:action = '' OR ae.action = :action)
         AND (
           :q = ''
           OR lower(ae.action) LIKE :qLike
           OR lower(COALESCE(a.email, '')) LIKE :qLike
           OR lower(COALESCE(ae.target_ref, '')) LIKE :qLike
         )
       ORDER BY ae.at_time DESC
       LIMIT :limit OFFSET :offset`,
      {
        type: QueryTypes.SELECT,
        replacements: { action, q, qLike: `%${q}%`, limit, offset },
      }
    )
    .catch(() => []);

  return NextResponse.json({ events, limit, offset });
}

export async function getBranchDashboard(req: Request) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { Membership, Branch } = initModels();
  const memberships = await Membership.findAll({
    where: { account_id: user.id, active: true },
    attributes: ["role", "branch_id"],
    raw: true,
  });

  const hasBranchAccess = memberships.some((m) =>
    [
      "branch_admin",
      "branch_manager",
      "counselor",
      "coordinator",
      "teacher",
      "instructor",
      "hq_admin",
      "admin",
    ].includes(m.role)
  );
  if (!hasBranchAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const isGlobal = memberships.some((m) =>
    ["hq_admin", "admin"].includes(m.role)
  );
  const allowedBranchIds = memberships
    .map((m) => m.branch_id)
    .filter((id): id is string => Boolean(id));

  const branches = isGlobal
    ? await Branch.findAll({
        attributes: ["id", "code", "name", "active", "admission_enabled"],
        order: [["name", "ASC"]],
        raw: true,
      })
    : allowedBranchIds.length > 0
      ? await Branch.findAll({
          where: { id: allowedBranchIds },
          attributes: ["id", "code", "name", "active", "admission_enabled"],
          order: [["name", "ASC"]],
          raw: true,
        })
      : [];

  const sequelize = getSequelize();
  const [batches, pendingRegistrations] = await Promise.all([
    sequelize
      .query(
        `SELECT b.id, b.branch_id, b.capacity, c.title AS course_title,
                CASE WHEN b.active THEN 'active' ELSE 'inactive' END AS status
         FROM batches b
         LEFT JOIN courses c ON c.id = b.course_id
         ORDER BY b.created_at DESC
         LIMIT 50`,
        { type: QueryTypes.SELECT }
      )
      .catch(() => []),
    sequelize
      .query(
        `SELECT r.id, r.status, a.email AS student_email, c.title AS course_title,
                b.name AS branch_name, r.branch_id
         FROM registrations r
         LEFT JOIN accounts a ON a.id = r.account_id
         LEFT JOIN courses c ON c.id = r.course_id
         LEFT JOIN branches b ON b.id = r.branch_id
         WHERE r.status IN ('submitted', 'pending', 'under_review')
         ORDER BY r.created_at DESC
         LIMIT 50`,
        { type: QueryTypes.SELECT }
      )
      .catch(() => []),
  ]);

  return NextResponse.json({
    user,
    memberships,
    branches,
    batches,
    pendingRegistrations,
  });
}

export async function getStudentDashboard(req: Request) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    user,
    applications: [],
    enrollments: [],
    notices: [],
  });
}
