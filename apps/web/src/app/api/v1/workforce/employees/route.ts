import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { z } from "zod";
import { getAuthUser } from "@/lib/auth";
import { getSequelize } from "@/lib/sequelize";
import { initModels } from "@/models";

const createEmployeeSchema = z.object({
  email: z.string().email().max(254),
  role: z.enum([
    "hq_admin",
    "hq_academic",
    "hq_academics",
    "hq_exams",
    "hq_credentials",
    "hq_operations",
    "hq_hr",
    "hq_workforce",
    "hq_cms",
    "hq_auditor",
    "branch_admin",
    "branch_manager",
    "counselor",
    "coordinator",
    "teacher",
    "instructor",
  ]),
  branchId: z.string().uuid().optional().nullable(),
});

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
    ["hq_admin", "hq_workforce", "hq_auditor", "admin"].includes(m.role)
  );
  const scopedBranchIds = memberships
    .filter(
      (m) =>
        ["branch_admin", "branch_manager", "coordinator"].includes(m.role) &&
        m.branch_id
    )
    .map((m) => m.branch_id as string);

  if (!isGlobal && scopedBranchIds.length === 0) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sequelize = getSequelize();
  try {
    const whereClause = isGlobal
      ? ""
      : "WHERE m.branch_id = ANY(:branchIds::uuid[])";

    const employees = await sequelize.query(
      `SELECT m.id, a.email, m.role, m.branch_id,
              CASE WHEN m.active THEN 'active' ELSE 'suspended' END AS membership_status,
              NULL::text AS valid_until
       FROM memberships m
       JOIN accounts a ON a.id = m.account_id
       ${whereClause}
       ORDER BY m.created_at DESC
       LIMIT 200`,
      {
        type: QueryTypes.SELECT,
        replacements: { branchIds: scopedBranchIds },
      }
    );

    return NextResponse.json({ employees });
  } catch {
    return NextResponse.json(
      { error: "Unable to load employee directory" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { Membership, Account } = initModels();
  const actorMemberships = await Membership.findAll({
    where: { account_id: user.id, active: true },
    attributes: ["role"],
    raw: true,
  });

  const canManage = actorMemberships.some((m) =>
    ["hq_admin", "hq_workforce", "admin"].includes(m.role)
  );
  if (!canManage) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createEmployeeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid assignment payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const targetAccount = await Account.findOne({
    where: { email: parsed.data.email.toLowerCase() },
    attributes: ["id", "email"],
    raw: true,
  });
  if (!targetAccount) {
    return NextResponse.json(
      { error: "Account with that email was not found." },
      { status: 404 }
    );
  }

  const sequelize = getSequelize();
  const membership = await Membership.create({
    account_id: targetAccount.id,
    role: parsed.data.role,
    branch_id: parsed.data.branchId ?? null,
    active: true,
  });

  await sequelize
    .query(
      `INSERT INTO audit_events (actor, action, target)
       VALUES (:actor, 'workforce.assign', :target)`,
      {
        replacements: {
          actor: user.id,
          target: targetAccount.id,
        },
      }
    )
    .catch(() => {});

  return NextResponse.json({ membership }, { status: 201 });
}
