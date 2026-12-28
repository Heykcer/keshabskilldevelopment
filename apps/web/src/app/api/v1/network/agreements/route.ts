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
