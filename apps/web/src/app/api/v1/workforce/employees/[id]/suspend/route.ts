import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthUser } from "@/lib/auth";
import { getSequelize } from "@/lib/sequelize";
import { initModels } from "@/models";

const uuidSchema = z.string().uuid();

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid membership ID" }, { status: 400 });
  }

  const { Membership } = initModels();
  const actorMemberships = await Membership.findAll({
    where: { account_id: user.id, active: true },
    attributes: ["role"],
    raw: true,
  });

  const canSuspend = actorMemberships.some((m) =>
    ["hq_admin", "hq_workforce", "admin"].includes(m.role)
  );
  if (!canSuspend) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [updated] = await Membership.update(
    { active: false },
    { where: { id } }
  );
  if (updated === 0) {
    return NextResponse.json({ error: "Membership not found" }, { status: 404 });
  }

  const sequelize = getSequelize();
  await sequelize
    .query(
      `INSERT INTO audit_events (actor, action, target)
       VALUES (:actor, 'workforce.suspend', :target)`,
      { replacements: { actor: user.id, target: id } }
    )
    .catch(() => {});

  return NextResponse.json({ ok: true, id, membership_status: "suspended" });
}
