import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { getHqAuthUser } from "@/server/auth/session";
import { initModels } from "@/server/db/models";
import { getSequelize } from "@/server/db/sequelize";

async function requireHqUser(req: Request) {
  const user = await getHqAuthUser(req);
  if (!user) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const { Membership } = initModels();
  const memberships = await Membership.findAll({
    where: { account_id: user.id, active: true },
    attributes: ["role"],
    raw: true,
  });

  const hasHqAccess = memberships.some(
    (m) => m.role.startsWith("hq_") || m.role === "admin"
  );
  if (!hasHqAccess) {
    return {
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }
  return { user };
}

export async function listAgreements(req: Request) {
  const auth = await requireHqUser(req);
  if ("error" in auth) return auth.error;

  const sequelize = getSequelize();
  try {
    const agreements = await sequelize.query(
      `SELECT pa.id, pa.agreement_no, b.name AS branch_name, pa.status
       FROM partner_agreements pa
       LEFT JOIN branches b ON b.id = pa.branch_id
       ORDER BY pa.created_at DESC
       LIMIT 100`,
      { type: QueryTypes.SELECT }
    );

    return NextResponse.json({ agreements });
  } catch (err) {
    const code = (err as { original?: { code?: string } })?.original?.code;
    if (code === "42P01") {
      return NextResponse.json({ agreements: [] });
    }
    return NextResponse.json(
      { error: "Unable to load partner agreements" },
      { status: 500 }
    );
  }
}

export async function listPartnerApplications(req: Request) {
  const auth = await requireHqUser(req);
  if ("error" in auth) return auth.error;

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
