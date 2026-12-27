import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { initModels } from "@/models";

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

  const hasBranchAccess = memberships.some((m) =>
    ["branch_manager", "counselor", "instructor", "hq_admin"].includes(m.role)
  );
  if (!hasBranchAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ user, memberships });
}
