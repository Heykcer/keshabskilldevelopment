import { NextResponse } from "next/server";
import type { Transaction } from "sequelize";
import { getHqAuthUser, type AuthUser } from "@/server/auth/session";
import { initModels } from "@/server/db/models";
import { getSequelize } from "@/server/db/sequelize";

export const ALL_HQ_ROLES = [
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
  "admin",
] as const;

export type HqGuardResult =
  | { ok: true; user: AuthUser; roles: string[] }
  | { ok: false; response: NextResponse };

export async function requireHqRoles(
  req: Request,
  allowedRoles: readonly string[] = ALL_HQ_ROLES
): Promise<HqGuardResult> {
  const user = await getHqAuthUser(req);
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const { Membership } = initModels();
  const memberships = await Membership.findAll({
    where: { account_id: user.id, active: true },
    attributes: ["role"],
    raw: true,
  });

  const roles = memberships.map((m) => m.role);
  const allowed = roles.some(
    (r) =>
      allowedRoles.includes(r) ||
      (allowedRoles === ALL_HQ_ROLES && r.startsWith("hq_"))
  );

  if (!allowed) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return { ok: true, user, roles };
}

export async function writeAuditEvent(params: {
  actor: string;
  action: string;
  target?: string | null;
  targetRef?: string | null;
  metadata?: Record<string, unknown>;
  transaction?: Transaction;
}): Promise<void> {
  const sequelize = getSequelize();
  await sequelize
    .query(
      `INSERT INTO audit_events (actor, action, target, target_ref, metadata)
       VALUES (:actor, :action, :target, :targetRef, :metadata::jsonb)`,
      {
        replacements: {
          actor: params.actor,
          action: params.action,
          target: params.target ?? null,
          targetRef: params.targetRef ?? null,
          metadata: JSON.stringify(params.metadata ?? {}),
        },
        transaction: params.transaction,
      }
    )
    .catch(() => {
      // Never break primary transaction if audit metadata logging fails
    });
}
