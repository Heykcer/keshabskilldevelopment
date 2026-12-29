import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { z } from "zod";
import { requireHqRoles, writeAuditEvent } from "@/server/auth/hqGuard";
import { initModels } from "@/server/db/models";
import { getSequelize } from "@/server/db/sequelize";

const uuidSchema = z.string().uuid();

const slugSchema = z
  .string()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers, and hyphens.");

const createCourseSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: slugSchema,
  published: z.boolean().default(false),
  branchIds: z.array(z.string().uuid()).default([]),
});

const updateCourseSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  published: z.boolean().optional(),
  branchIds: z.array(z.string().uuid()).optional(),
});

const assignBranchesSchema = z.object({
  branchIds: z.array(z.string().uuid()),
  admissionOpen: z.boolean().optional(),
});

const createEditionSchema = z.object({
  modules: z
    .array(z.string().trim().min(2).max(200))
    .min(1, "Add at least one module title.")
    .max(50),
  publish: z.boolean().optional().default(true),
});

const READ_ROLES = [
  "hq_admin",
  "hq_academic",
  "hq_academics",
  "hq_auditor",
  "admin",
];
const WRITE_ROLES = ["hq_admin", "hq_academic", "hq_academics", "admin"];

export async function listHqCourses(req: Request) {
  const guard = await requireHqRoles(req, READ_ROLES);
  if (!guard.ok) return guard.response;

  const sequelize = getSequelize();
  const courses = await sequelize.query<{
    id: string;
    slug: string;
    title: string;
    published: boolean;
    created_at: string;
    enrolled_count: number;
    edition_count: number;
    assigned_branches: Array<{
      branch_id: string;
      code: string;
      name: string;
      admission_open: boolean;
    }>;
  }>(
    `SELECT c.id, c.slug, c.title, c.published, c.created_at,
            (SELECT COUNT(*)::int FROM enrollments e WHERE e.course_id = c.id) AS enrolled_count,
            (SELECT COUNT(*)::int FROM curriculum_versions cv WHERE cv.course = c.id) AS edition_count,
            COALESCE(
              (SELECT json_agg(
                 json_build_object(
                   'branch_id', b.id,
                   'code', b.code,
                   'name', b.name,
                   'admission_open', bc.admission_open
                 ) ORDER BY b.name ASC
               )
               FROM branch_courses bc
               JOIN branches b ON b.id = bc.branch_id
               WHERE bc.course_id = c.id AND bc.active = true),
              '[]'::json
            ) AS assigned_branches
     FROM courses c
     ORDER BY c.title ASC`,
    { type: QueryTypes.SELECT }
  );

  return NextResponse.json({ courses });
}

export async function createHqCourse(req: Request) {
  const guard = await requireHqRoles(req, WRITE_ROLES);
  if (!guard.ok) return guard.response;

  const body = await req.json().catch(() => null);
  const parsed = createCourseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid course payload.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { title, slug, published, branchIds } = parsed.data;
  const uniqueBranchIds = Array.from(new Set(branchIds));

  if (published && uniqueBranchIds.length === 0) {
    return NextResponse.json(
      { error: "A published course must be assigned to at least one branch." },
      { status: 400 }
    );
  }

  const { Course, Branch } = initModels();
  const existing = await Course.findOne({ where: { slug } });
  if (existing) {
    return NextResponse.json(
      { error: "A course with that slug already exists." },
      { status: 409 }
    );
  }

  if (uniqueBranchIds.length > 0) {
    const validBranches = await Branch.findAll({
      where: { id: uniqueBranchIds },
      attributes: ["id"],
      raw: true,
    });
    if (validBranches.length !== uniqueBranchIds.length) {
      return NextResponse.json(
        { error: "One or more selected branches do not exist." },
        { status: 400 }
      );
    }
  }

  const sequelize = getSequelize();
  const created = await sequelize.transaction(async (t) => {
    const course = await Course.create(
      { title, slug, published },
      { transaction: t }
    );

    for (const branchId of uniqueBranchIds) {
      await sequelize.query(
        `INSERT INTO branch_courses (branch_id, course_id, active, admission_open, assigned_by)
         VALUES (:branchId, :courseId, true, true, :actor)
         ON CONFLICT (branch_id, course_id)
         DO UPDATE SET active = true, assigned_by = :actor, assigned_at = now()`,
        {
          replacements: {
            branchId,
            courseId: course.id,
            actor: guard.user.id,
          },
          transaction: t,
        }
      );
    }

    await writeAuditEvent({
      actor: guard.user.id,
      action: "course.create",
      target: course.id,
      targetRef: slug,
      metadata: { title, published, branchIds: uniqueBranchIds },
      transaction: t,
    });

    return course;
  });

  revalidatePath("/courses");
  revalidatePath("/");
  return NextResponse.json({ course: created }, { status: 201 });
}

export async function updateHqCourse(req: Request, id: string) {
  const guard = await requireHqRoles(req, WRITE_ROLES);
  if (!guard.ok) return guard.response;

  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const parsed = updateCourseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { Course, Branch } = initModels();
  const course = await Course.findByPk(id);
  if (!course) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  const sequelize = getSequelize();

  if (parsed.data.branchIds !== undefined) {
    const uniqueBranchIds = Array.from(new Set(parsed.data.branchIds));
    const willBePublished = parsed.data.published ?? course.published;
    if (willBePublished && uniqueBranchIds.length === 0) {
      return NextResponse.json(
        { error: "Cannot leave a published course with zero assigned branches." },
        { status: 400 }
      );
    }
    if (uniqueBranchIds.length > 0) {
      const valid = await Branch.findAll({
        where: { id: uniqueBranchIds },
        attributes: ["id"],
        raw: true,
      });
      if (valid.length !== uniqueBranchIds.length) {
        return NextResponse.json(
          { error: "One or more selected branches do not exist." },
          { status: 400 }
        );
      }
    }
  } else if (parsed.data.published === true) {
    const [{ cnt }] = await sequelize.query<{ cnt: number }>(
      `SELECT COUNT(*)::int AS cnt
       FROM branch_courses
       WHERE course_id = :courseId AND active = true`,
      { type: QueryTypes.SELECT, replacements: { courseId: id } }
    );
    if (cnt === 0) {
      return NextResponse.json(
        { error: "Assign this course to at least one branch before publishing." },
        { status: 400 }
      );
    }
  }

  const updated = await sequelize.transaction(async (t) => {
    await course.update(
      {
        ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
        ...(parsed.data.published !== undefined
          ? { published: parsed.data.published }
          : {}),
      },
      { transaction: t }
    );

    if (parsed.data.branchIds !== undefined) {
      const uniqueBranchIds = Array.from(new Set(parsed.data.branchIds));
      if (uniqueBranchIds.length === 0) {
        await sequelize.query(
          `UPDATE branch_courses SET active = false WHERE course_id = :courseId`,
          { replacements: { courseId: id }, transaction: t }
        );
      } else {
        await sequelize.query(
          `UPDATE branch_courses
           SET active = false
           WHERE course_id = :courseId
             AND NOT (branch_id = ANY(:branchIds::uuid[]))`,
          {
            replacements: { courseId: id, branchIds: uniqueBranchIds },
            transaction: t,
          }
        );
        for (const branchId of uniqueBranchIds) {
          await sequelize.query(
            `INSERT INTO branch_courses (branch_id, course_id, active, admission_open, assigned_by)
             VALUES (:branchId, :courseId, true, true, :actor)
             ON CONFLICT (branch_id, course_id)
             DO UPDATE SET active = true, assigned_by = :actor, assigned_at = now()`,
            {
              replacements: {
                branchId,
                courseId: id,
                actor: guard.user.id,
              },
              transaction: t,
            }
          );
        }
      }
    }

    await writeAuditEvent({
      actor: guard.user.id,
      action: "course.update",
      target: id,
      targetRef: course.slug,
      metadata: parsed.data,
      transaction: t,
    });

    return course;
  });

  revalidatePath("/courses");
  revalidatePath("/");
  return NextResponse.json({ course: updated });
}

export async function assignCourseBranches(req: Request, courseId: string) {
  const guard = await requireHqRoles(req, WRITE_ROLES);
  if (!guard.ok) return guard.response;

  if (!uuidSchema.safeParse(courseId).success) {
    return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const parsed = assignBranchesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid branch assignment payload." },
      { status: 400 }
    );
  }

  const { Course, Branch } = initModels();
  const course = await Course.findByPk(courseId);
  if (!course) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  const uniqueBranchIds = Array.from(new Set(parsed.data.branchIds));
  if (course.published && uniqueBranchIds.length === 0) {
    return NextResponse.json(
      { error: "Published courses must stay assigned to at least one branch." },
      { status: 400 }
    );
  }

  if (uniqueBranchIds.length > 0) {
    const valid = await Branch.findAll({
      where: { id: uniqueBranchIds },
      attributes: ["id"],
      raw: true,
    });
    if (valid.length !== uniqueBranchIds.length) {
      return NextResponse.json(
        { error: "One or more selected branches do not exist." },
        { status: 400 }
      );
    }
  }

  const sequelize = getSequelize();
  await sequelize.transaction(async (t) => {
    if (uniqueBranchIds.length === 0) {
      await sequelize.query(
        `UPDATE branch_courses SET active = false WHERE course_id = :courseId`,
        { replacements: { courseId }, transaction: t }
      );
    } else {
      await sequelize.query(
        `UPDATE branch_courses
         SET active = false
         WHERE course_id = :courseId
           AND NOT (branch_id = ANY(:branchIds::uuid[]))`,
        {
          replacements: { courseId, branchIds: uniqueBranchIds },
          transaction: t,
        }
      );

      for (const branchId of uniqueBranchIds) {
        await sequelize.query(
          `INSERT INTO branch_courses (branch_id, course_id, active, admission_open, assigned_by)
           VALUES (:branchId, :courseId, true, :admissionOpen, :actor)
           ON CONFLICT (branch_id, course_id)
           DO UPDATE SET
             active = true,
             admission_open = COALESCE(:admissionOpenOpt, branch_courses.admission_open),
             assigned_by = :actor,
             assigned_at = now()`,
          {
            replacements: {
              branchId,
              courseId,
              admissionOpen: parsed.data.admissionOpen ?? true,
              admissionOpenOpt: parsed.data.admissionOpen ?? null,
              actor: guard.user.id,
            },
            transaction: t,
          }
        );
      }
    }

    await writeAuditEvent({
      actor: guard.user.id,
      action: "course.assign_branches",
      target: courseId,
      targetRef: course.slug,
      metadata: {
        branchIds: uniqueBranchIds,
        admissionOpen: parsed.data.admissionOpen,
      },
      transaction: t,
    });
  });

  return NextResponse.json({ ok: true, courseId, branchIds: uniqueBranchIds });
}

export async function listCourseEditions(req: Request, courseId: string) {
  const guard = await requireHqRoles(req, READ_ROLES);
  if (!guard.ok) return guard.response;

  if (!uuidSchema.safeParse(courseId).success) {
    return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
  }

  const sequelize = getSequelize();
  const editions = await sequelize.query(
    `SELECT cv.id, cv.edition, cv.published_at, cv.created_at,
            COALESCE(
              (SELECT json_agg(
                 json_build_object('id', m.id, 'title', m.title, 'position', m.position)
                 ORDER BY m.position ASC
               )
               FROM modules m WHERE m.edition = cv.id),
              '[]'::json
            ) AS modules
     FROM curriculum_versions cv
     WHERE cv.course = :courseId
     ORDER BY cv.edition DESC`,
    { type: QueryTypes.SELECT, replacements: { courseId } }
  );

  return NextResponse.json({ editions });
}

export async function createCourseEdition(req: Request, courseId: string) {
  const guard = await requireHqRoles(req, WRITE_ROLES);
  if (!guard.ok) return guard.response;

  if (!uuidSchema.safeParse(courseId).success) {
    return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createEditionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid edition payload.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { Course } = initModels();
  const course = await Course.findByPk(courseId);
  if (!course) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  const sequelize = getSequelize();
  const created = await sequelize.transaction(async (t) => {
    const [{ next_edition }] = await sequelize.query<{ next_edition: number }>(
      `SELECT COALESCE(MAX(edition), 0)::int + 1 AS next_edition
       FROM curriculum_versions WHERE course = :courseId`,
      { type: QueryTypes.SELECT, replacements: { courseId }, transaction: t }
    );

    const [editionRow] = await sequelize.query<{ id: string; edition: number }>(
      `INSERT INTO curriculum_versions (course, edition, published_at)
       VALUES (:courseId, :edition, CASE WHEN :publish THEN now() ELSE NULL END)
       RETURNING id, edition`,
      {
        type: QueryTypes.SELECT,
        replacements: {
          courseId,
          edition: next_edition,
          publish: parsed.data.publish,
        },
        transaction: t,
      }
    );

    for (let i = 0; i < parsed.data.modules.length; i++) {
      await sequelize.query(
        `INSERT INTO modules (edition, title, position)
         VALUES (:editionId, :title, :position)`,
        {
          replacements: {
            editionId: editionRow.id,
            title: parsed.data.modules[i],
            position: i + 1,
          },
          transaction: t,
        }
      );
    }

    await writeAuditEvent({
      actor: guard.user.id,
      action: "curriculum.edition.create",
      target: editionRow.id,
      targetRef: course.slug,
      metadata: { edition: editionRow.edition, moduleCount: parsed.data.modules.length },
      transaction: t,
    });

    return editionRow;
  });

  return NextResponse.json({ edition: created }, { status: 201 });
}
