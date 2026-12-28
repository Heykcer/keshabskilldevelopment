import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { getAuthUser, getHqAuthUser } from "@/server/auth/session";
import { initModels } from "@/server/db/models";
import { getSequelize } from "@/server/db/sequelize";

export async function getHqDashboard(req: Request) {
  const user = await getHqAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { Membership, Course, Branch } = initModels();
  const memberships = await Membership.findAll({
    where: { account_id: user.id, active: true },
    attributes: ["role", "branch_id"],
    raw: true,
  });

  const hasHqAccess = memberships.some(
    (m) => m.role.startsWith("hq_") || m.role === "admin"
  );
  if (!hasHqAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sequelize = getSequelize();
  const [courses, branches, recentAuditEvents] = await Promise.all([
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
        `SELECT ae.id, ae.action, ae.target, ae.at_time, a.email AS actor_email
         FROM audit_events ae
         LEFT JOIN accounts a ON a.id = ae.actor
         ORDER BY ae.at_time DESC
         LIMIT 25`,
        { type: QueryTypes.SELECT }
      )
      .catch(() => []),
  ]);

  return NextResponse.json({
    user,
    memberships,
    courses,
    branches,
    recentAuditEvents,
  });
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
        `SELECT b.id, b.branch, b.capacity, c.title AS course_title,
                COALESCE(b.status, 'planned') AS status
         FROM batches b
         LEFT JOIN course_editions ce ON ce.id = b.edition
         LEFT JOIN courses c ON c.id = ce.course
         ORDER BY b.created_at DESC
         LIMIT 50`,
        { type: QueryTypes.SELECT }
      )
      .catch(() => []),
    sequelize
      .query(
        `SELECT r.id, r.status, a.email AS student_email, c.title AS course_title,
                b.name AS branch_name, r.branch AS branch_id
         FROM registrations r
         LEFT JOIN accounts a ON a.id = r.account
         LEFT JOIN courses c ON c.id = r.course
         LEFT JOIN branches b ON b.id = r.branch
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
