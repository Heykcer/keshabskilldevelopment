import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { getAuthUser } from "@/lib/auth";
import { getSequelize } from "@/lib/sequelize";
import { initModels } from "@/models";

export async function GET(req: Request) {
  const user = await getAuthUser(req);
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
