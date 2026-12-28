import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { z } from "zod";
import { getAuthUser } from "@/lib/auth";
import { getSequelize } from "@/lib/sequelize";
import { initModels } from "@/models";

const branchParamSchema = z.string().uuid().optional();

export async function GET(req: Request) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { Membership } = initModels();
  const memberships = await Membership.findAll({
    where: { account_id: user.id, active: true },
    attributes: ["role", "branch_id"],
    raw: true,
  });

  const isGlobal = memberships.some((m) =>
    ["hq_admin", "hq_auditor", "admin"].includes(m.role)
  );
  const branchRoles = new Set([
    "branch_admin",
    "branch_manager",
    "counselor",
    "coordinator",
  ]);
  const scopedBranchIds = memberships
    .filter((m) => branchRoles.has(m.role) && m.branch_id)
    .map((m) => m.branch_id as string);

  if (!isGlobal && scopedBranchIds.length === 0) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const url = new URL(req.url);
  const rawBranch = url.searchParams.get("branch") ?? undefined;
  const parsed = branchParamSchema.safeParse(rawBranch);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid branch ID" }, { status: 400 });
  }

  const requestedBranch = parsed.data;
  if (requestedBranch && !isGlobal && !scopedBranchIds.includes(requestedBranch)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sequelize = getSequelize();
  try {
    const whereClause = requestedBranch
      ? "WHERE l.branch = :branchId"
      : isGlobal
      ? ""
      : "WHERE l.branch = ANY(:branchIds::uuid[])";

    const leads = await sequelize.query(
      `SELECT l.id, c.name AS contact_name, c.phone AS contact_phone,
              l.pipeline, l.stage, l.version, l.branch AS branch_id
       FROM crm_leads l
       JOIN crm_contacts c ON c.id = l.contact
       ${whereClause}
       ORDER BY l.created_at DESC
       LIMIT 100`,
      {
        type: QueryTypes.SELECT,
        replacements: {
          branchId: requestedBranch ?? null,
          branchIds: scopedBranchIds,
        },
      }
    );

    return NextResponse.json({ leads });
  } catch (err) {
    const code = (err as { original?: { code?: string } })?.original?.code;
    if (code === "42P01") {
      return NextResponse.json({ leads: [] });
    }
    return NextResponse.json(
      { error: "Unable to load CRM leads" },
      { status: 500 }
    );
  }
}
