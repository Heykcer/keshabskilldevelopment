import { NextResponse } from "next/server";
import { QueryTypes, Transaction } from "sequelize";
import { z } from "zod";
import { getAuthUser } from "@/server/auth/session";
import { getSequelize } from "@/server/db/sequelize";

const admitSchema = z
  .object({
    registrationId: z.string().uuid(),
    batchId: z.string().uuid().optional(),
    awaitingBatch: z.boolean().optional(),
    requestKey: z.string().min(1).max(200),
  })
  .refine((d) => Boolean(d.batchId) || d.awaitingBatch === true, {
    message: "Either batchId or awaitingBatch=true is required",
  });

export async function admitStudent(req: Request) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = admitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { registrationId, batchId, awaitingBatch, requestKey } = parsed.data;
  const sequelize = getSequelize();

  return sequelize.transaction(async (t: Transaction) => {
    const existing = await sequelize.query<{
      id: string;
      enrollment_id: string;
      batch_id: string | null;
      created_at: string;
    }>(
      `SELECT id, enrollment_id, batch_id, created_at
       FROM admission_log
       WHERE request_key = $1
       LIMIT 1`,
      { bind: [requestKey], type: QueryTypes.SELECT, transaction: t }
    );

    if (existing.length > 0) {
      const row = existing[0];
      return NextResponse.json({
        enrollmentId: row.enrollment_id,
        placementId: null,
        status: row.batch_id ? "placed" : "awaiting_batch",
        logId: row.id,
        createdAt: row.created_at,
        idempotentReplay: true,
      });
    }

    const memberships = await sequelize.query<{
      role: string;
      branch_id: string | null;
    }>(
      `SELECT role, branch_id
       FROM memberships
       WHERE account_id = $1 AND active = true`,
      { bind: [user.id], type: QueryTypes.SELECT, transaction: t }
    );

    const hasBranchGrant = (branchId: string) =>
      memberships.some(
        (m) =>
          m.role === "hq_admin" ||
          ((m.role === "branch_manager" || m.role === "counselor") &&
            m.branch_id === branchId)
      );

    if (awaitingBatch && !batchId) {
      const regs = await sequelize.query<{
        id: string;
        branch_id: string;
        course_id: string;
      }>(
        `SELECT id, branch_id, course_id
         FROM registrations
         WHERE id = $1
         FOR UPDATE`,
        { bind: [registrationId], type: QueryTypes.SELECT, transaction: t }
      );

      if (regs.length === 0) {
        return NextResponse.json({ error: "Registration not found" }, { status: 404 });
      }
      const reg = regs[0];
      if (!hasBranchGrant(reg.branch_id)) {
        return NextResponse.json(
          { error: "Forbidden: insufficient branch or role grant" },
          { status: 403 }
        );
      }

      const [enr] = await sequelize.query<{ id: string }>(
        `INSERT INTO enrollments (registration_id, branch_id, course_id)
         VALUES ($1, $2, $3)
         RETURNING id`,
        { bind: [registrationId, reg.branch_id, reg.course_id], type: QueryTypes.SELECT, transaction: t }
      );

      const [log] = await sequelize.query<{ id: string; created_at: string }>(
        `INSERT INTO admission_log (actor, request_key, registration_id, batch_id, enrollment_id)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, created_at`,
        { bind: [user.id, requestKey, registrationId, null, enr.id], type: QueryTypes.SELECT, transaction: t }
      );

      return NextResponse.json(
        {
          enrollmentId: enr.id,
          placementId: null,
          status: "awaiting_batch",
          logId: log.id,
          createdAt: log.created_at,
        },
        { status: 201 }
      );
    }

    const batches = await sequelize.query<{
      capacity: number;
      active: boolean;
      branch_id: string;
      course_id: string;
    }>(
      `SELECT capacity, active, branch_id, course_id
       FROM batches
       WHERE id = $1
       FOR UPDATE`,
      { bind: [batchId], type: QueryTypes.SELECT, transaction: t }
    );

    if (batches.length === 0) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }
    const batch = batches[0];
    if (!batch.active) {
      return NextResponse.json({ error: "Batch is not active" }, { status: 409 });
    }
    if (!hasBranchGrant(batch.branch_id)) {
      return NextResponse.json(
        { error: "Forbidden: insufficient branch or role grant" },
        { status: 403 }
      );
    }

    const [countRow] = await sequelize.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM placements
       WHERE batch_id = $1 AND active = true`,
      { bind: [batchId], type: QueryTypes.SELECT, transaction: t }
    );
    if (Number.parseInt(countRow?.count ?? "0", 10) >= batch.capacity) {
      return NextResponse.json({ error: "Batch is full" }, { status: 409 });
    }

    const [enr] = await sequelize.query<{ id: string }>(
      `INSERT INTO enrollments (registration_id, branch_id, course_id)
       VALUES ($1, $2, $3)
       RETURNING id`,
      { bind: [registrationId, batch.branch_id, batch.course_id], type: QueryTypes.SELECT, transaction: t }
    );

    const [plc] = await sequelize.query<{ id: string }>(
      `INSERT INTO placements (enrollment_id, batch_id, active)
       VALUES ($1, $2, true)
       RETURNING id`,
      { bind: [enr.id, batchId], type: QueryTypes.SELECT, transaction: t }
    );

    const [log] = await sequelize.query<{ id: string; created_at: string }>(
      `INSERT INTO admission_log (actor, request_key, registration_id, batch_id, enrollment_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, created_at`,
      { bind: [user.id, requestKey, registrationId, batchId, enr.id], type: QueryTypes.SELECT, transaction: t }
    );

    return NextResponse.json(
      {
        enrollmentId: enr.id,
        placementId: plc.id,
        status: "placed",
        logId: log.id,
        createdAt: log.created_at,
      },
      { status: 201 }
    );
  });
}
