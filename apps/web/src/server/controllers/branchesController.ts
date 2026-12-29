import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { z } from "zod";
import { requireHqRoles, writeAuditEvent } from "@/server/auth/hqGuard";
import { initModels } from "@/server/db/models";
import { getSequelize } from "@/server/db/sequelize";

const uuidSchema = z.string().uuid();

const createBranchSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(24)
    .regex(/^[A-Za-z0-9-]+$/, "Code may only contain letters, numbers, and hyphens.")
    .transform((v) => v.toUpperCase()),
  name: z.string().trim().min(2).max(160),
  timezone: z.string().trim().min(2).max(64).default("Asia/Kolkata"),
  active: z.boolean().default(true),
  admissionEnabled: z.boolean().default(true),
  courseIds: z.array(z.string().uuid()).default([]),
});

const updateBranchSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  timezone: z.string().trim().min(2).max(64).optional(),
  active: z.boolean().optional(),
  admissionEnabled: z.boolean().optional(),
});

const READ_ROLES = [
  "hq_admin",
  "hq_academic",
  "hq_academics",
  "hq_operations",
  "hq_auditor",
  "admin",
];
const WRITE_ROLES = ["hq_admin", "hq_operations", "admin"];

export async function listBranchesWithStats(req: Request) {
  const guard = await requireHqRoles(req, READ_ROLES);
  if (!guard.ok) return guard.response;

  const sequelize = getSequelize();
  const branches = await sequelize.query(
    `SELECT b.id, b.code, b.name, b.active, b.admission_enabled, b.timezone,
            (SELECT COUNT(*)::int FROM branch_courses bc WHERE bc.branch_id = b.id AND bc.active = true) AS assigned_courses_count,
            (SELECT COUNT(*)::int FROM enrollments e WHERE e.branch_id = b.id) AS enrolled_students_count,
            (SELECT COUNT(*)::int FROM batches ba WHERE ba.branch_id = b.id AND ba.active = true) AS active_batches_count,
            (SELECT COUNT(*)::int FROM crm_leads l WHERE l.branch = b.id AND l.stage <> 'closed') AS open_leads_count,
            (SELECT COUNT(*)::int FROM memberships m WHERE m.branch_id = b.id AND m.active = true) AS staff_count,
            COALESCE(
              (SELECT json_agg(
                 json_build_object(
                   'course_id', c.id,
                   'title', c.title,
                   'slug', c.slug,
                   'admission_open', bc.admission_open
                 ) ORDER BY c.title ASC
               )
               FROM branch_courses bc
               JOIN courses c ON c.id = bc.course_id
               WHERE bc.branch_id = b.id AND bc.active = true),
              '[]'::json
            ) AS assigned_courses
     FROM branches b
     ORDER BY b.name ASC`,
    { type: QueryTypes.SELECT }
  );

  return NextResponse.json({ branches });
}

export async function createBranch(req: Request) {
  const guard = await requireHqRoles(req, WRITE_ROLES);
  if (!guard.ok) return guard.response;

  const body = await req.json().catch(() => null);
  const parsed = createBranchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid branch details.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { code, name, timezone, active, admissionEnabled, courseIds } =
    parsed.data;
  const { Branch } = initModels();
  const existing = await Branch.findOne({ where: { code } });
  if (existing) {
    return NextResponse.json(
      { error: "A branch with that code already exists." },
      { status: 409 }
    );
  }

  const uniqueCourseIds = Array.from(new Set(courseIds));
  const sequelize = getSequelize();

  const created = await sequelize.transaction(async (t) => {
    const branch = await Branch.create(
      {
        code,
        name,
        timezone,
        active,
        admission_enabled: admissionEnabled,
      },
      { transaction: t }
    );

    for (const courseId of uniqueCourseIds) {
      await sequelize.query(
        `INSERT INTO branch_courses (branch_id, course_id, active, admission_open, assigned_by)
         VALUES (:branchId, :courseId, true, :admissionOpen, :actor)
         ON CONFLICT (branch_id, course_id)
         DO UPDATE SET active = true, assigned_by = :actor, assigned_at = now()`,
        {
          replacements: {
            branchId: branch.id,
            courseId,
            admissionOpen: admissionEnabled,
            actor: guard.user.id,
          },
          transaction: t,
        }
      );
    }

    await writeAuditEvent({
      actor: guard.user.id,
      action: "branch.create",
      target: branch.id,
      targetRef: code,
      metadata: { name, active, admissionEnabled, courseIds: uniqueCourseIds },
      transaction: t,
    });

    return branch;
  });

  revalidatePath("/centers");
  revalidatePath("/");
  return NextResponse.json({ branch: created }, { status: 201 });
}

export async function updateBranch(req: Request, id: string) {
  const guard = await requireHqRoles(req, WRITE_ROLES);
  if (!guard.ok) return guard.response;

  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid branch ID." }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const parsed = updateBranchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid branch update.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { Branch } = initModels();
  const branch = await Branch.findByPk(id);
  if (!branch) {
    return NextResponse.json({ error: "Branch not found." }, { status: 404 });
  }

  await branch.update({
    ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
    ...(parsed.data.timezone !== undefined
      ? { timezone: parsed.data.timezone }
      : {}),
    ...(parsed.data.active !== undefined ? { active: parsed.data.active } : {}),
    ...(parsed.data.admissionEnabled !== undefined
      ? { admission_enabled: parsed.data.admissionEnabled }
      : {}),
  });

  await writeAuditEvent({
    actor: guard.user.id,
    action: "branch.update",
    target: branch.id,
    targetRef: branch.code,
    metadata: parsed.data,
  });

  revalidatePath("/centers");
  revalidatePath("/");
  return NextResponse.json({ branch });
}

export async function listBranchStudents(req: Request, branchId: string) {
  const guard = await requireHqRoles(req, READ_ROLES);
  if (!guard.ok) return guard.response;

  if (!uuidSchema.safeParse(branchId).success) {
    return NextResponse.json({ error: "Invalid branch ID." }, { status: 400 });
  }

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const courseId = url.searchParams.get("courseId") ?? "";

  if (courseId && !uuidSchema.safeParse(courseId).success) {
    return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
  }

  const sequelize = getSequelize();
  const students = await sequelize.query(
    `SELECT e.id AS enrollment_id,
            a.id AS account_id,
            a.email,
            a.student_number,
            a.status AS account_status,
            c.id AS course_id,
            c.title AS course_title,
            r.status AS registration_status,
            e.created_at AS enrolled_at,
            p.batch_id,
            p.active AS placement_active,
            (SELECT COUNT(*)::int FROM attendance att
             JOIN placements pl ON pl.id = att.placement
             WHERE pl.enrollment_id = e.id AND att.status = 'present') AS present_count,
            (SELECT COUNT(*)::int FROM attendance att
             JOIN placements pl ON pl.id = att.placement
             WHERE pl.enrollment_id = e.id) AS total_attendance_count,
            (SELECT COUNT(*)::int FROM certificates cert
             WHERE cert.enrollment = e.id AND cert.status = 'valid') AS valid_certificates_count
     FROM enrollments e
     JOIN registrations r ON r.id = e.registration_id
     JOIN accounts a ON a.id = r.account_id
     JOIN courses c ON c.id = e.course_id
     LEFT JOIN LATERAL (
       SELECT batch_id, active
       FROM placements
       WHERE enrollment_id = e.id
       ORDER BY created_at DESC
       LIMIT 1
     ) p ON true
     WHERE e.branch_id = :branchId
       AND (:courseId = '' OR e.course_id::text = :courseId)
       AND (
         :q = ''
         OR lower(a.email) LIKE :qLike
         OR lower(COALESCE(a.student_number, '')) LIKE :qLike
         OR lower(c.title) LIKE :qLike
       )
     ORDER BY e.created_at DESC
     LIMIT 200`,
    {
      type: QueryTypes.SELECT,
      replacements: {
        branchId,
        courseId,
        q,
        qLike: `%${q}%`,
      },
    }
  );

  return NextResponse.json({ students });
}

export async function getBranchStudentDetail(
  req: Request,
  branchId: string,
  enrollmentId: string
) {
  const guard = await requireHqRoles(req, READ_ROLES);
  if (!guard.ok) return guard.response;

  if (
    !uuidSchema.safeParse(branchId).success ||
    !uuidSchema.safeParse(enrollmentId).success
  ) {
    return NextResponse.json(
      { error: "Invalid branch or enrollment ID." },
      { status: 400 }
    );
  }

  const sequelize = getSequelize();
  const rows = await sequelize.query(
    `SELECT e.id AS enrollment_id,
            e.created_at AS enrolled_at,
            b.id AS branch_id,
            b.code AS branch_code,
            b.name AS branch_name,
            c.id AS course_id,
            c.title AS course_title,
            c.slug AS course_slug,
            a.id AS account_id,
            a.email,
            a.student_number,
            a.status AS account_status,
            r.status AS registration_status,
            p.batch_id,
            p.active AS placement_active
     FROM enrollments e
     JOIN branches b ON b.id = e.branch_id
     JOIN courses c ON c.id = e.course_id
     JOIN registrations r ON r.id = e.registration_id
     JOIN accounts a ON a.id = r.account_id
     LEFT JOIN LATERAL (
       SELECT batch_id, active
       FROM placements
       WHERE enrollment_id = e.id
       ORDER BY created_at DESC
       LIMIT 1
     ) p ON true
     WHERE e.branch_id = :branchId AND e.id = :enrollmentId
     LIMIT 1`,
    { type: QueryTypes.SELECT, replacements: { branchId, enrollmentId } }
  );

  if (rows.length === 0) {
    return NextResponse.json(
      { error: "Student enrollment not found in this branch." },
      { status: 404 }
    );
  }

  // Academic-only details — explicitly NO fee, payment, transaction, or payslip data
  const [attendanceSummary, results, certificates] = await Promise.all([
    sequelize
      .query(
        `SELECT att.status, COUNT(*)::int AS count
         FROM attendance att
         JOIN placements pl ON pl.id = att.placement
         WHERE pl.enrollment_id = :enrollmentId
         GROUP BY att.status`,
        { type: QueryTypes.SELECT, replacements: { enrollmentId } }
      )
      .catch(() => []),
    sequelize
      .query(
        `SELECT ea.id, ea.attempt_no, ea.status, ea.result_outcome,
                ea.marks_obtained, ex.maximum, ea.is_absent, ea.created_at
         FROM exam_attempts ea
         JOIN exams ex ON ex.id = ea.exam
         WHERE ea.enrollment = :enrollmentId
         ORDER BY ea.created_at DESC`,
        { type: QueryTypes.SELECT, replacements: { enrollmentId } }
      )
      .catch(() => []),
    sequelize
      .query(
        `SELECT id, award_type, verification_code, status, digest, issued_at, revoked_reason
         FROM certificates
         WHERE enrollment = :enrollmentId
         ORDER BY issued_at DESC`,
        { type: QueryTypes.SELECT, replacements: { enrollmentId } }
      )
      .catch(() => []),
  ]);

  return NextResponse.json({
    student: rows[0],
    attendanceSummary,
    results,
    certificates,
  });
}
