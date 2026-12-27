import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { initModels } from "@/models";

export async function GET(req: Request) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let memberships: unknown[] = [];
  try {
    const { Membership } = initModels();
    memberships = await Membership.findAll({
      where: { account_id: user.id, active: true },
      attributes: ["id", "role", "branch_id"],
    });
  } catch (err) {
    console.error("Failed to load memberships in /auth/me:", err);
  }

  return NextResponse.json({ user, memberships });
}
