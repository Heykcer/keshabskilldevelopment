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

  const { Membership } = initModels();
  const memberships = await Membership.findAll({
    where: { account_id: user.id, active: true },
    attributes: ["role"],
    raw: true,
  });

  const hasHqAccess = memberships.some((m) =>
    m.role.startsWith("hq_") || m.role === "admin"
  );
  if (!hasHqAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sequelize = getSequelize();
  try {
    const applications = await sequelize.query(
      `SELECT fa.id, fa.location, fa.status, fa.version,
              NULL::uuid AS branch_id,
              COALESCE(c.name, 'Applicant') AS contact_name
       FROM franchise_applications fa
       LEFT JOIN crm_leads l ON l.id = fa.lead
       LEFT JOIN crm_contacts c ON c.id = l.contact
       ORDER BY fa.created_at DESC
       LIMIT 100`,
      { type: QueryTypes.SELECT }
    );

    return NextResponse.json({ applications });
  } catch (err) {
    const code = (err as { original?: { code?: string } })?.original?.code;
    if (code === "42P01") {
      return NextResponse.json({ applications: [] });
    }
    return NextResponse.json(
      { error: "Unable to load partner applications" },
      { status: 500 }
    );
  }
}
