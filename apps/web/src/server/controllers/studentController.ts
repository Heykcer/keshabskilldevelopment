import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { z } from "zod";
import { writeAuditEvent } from "@/server/auth/hqGuard";
import { requireStudentRole } from "@/server/auth/session";
import { getSequelize } from "@/server/db/sequelize";
import { generateCertificatePdf } from "@/server/pdf/certificatePdf";

const uuidSchema = z.string().uuid();

const applySchema = z.object({
  courseId: z.string().uuid(),
  branchId: z.string().uuid(),
  consentGiven: z.boolean().refine((v) => v === true, {
    message: "Please confirm consent before submitting your application.",
  }),
});

export async function getStudentProfile(req: Request) {
  const guard = await requireStudentRole(req);
  if (!guard.ok) return guard.response;

  try {
    const sequelize = getSequelize();
    const rows = await sequelize.query<{
      id: string;
      student_number: string | null;
      full_name: string | null;
      email: string;
      phone: string | null;
      date_of_birth: string | null;
      address: string | null;
      status: string;
      created_at: string;
    }>(
      `SELECT id, student_number, full_name, email, phone,
              date_of_birth::text AS date_of_birth,
              address, status, created_at
       FROM accounts
       WHERE id = $1
       LIMIT 1`,
      { bind: [guard.user.id], type: QueryTypes.SELECT }
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    return NextResponse.json({ profile: rows[0] });
  } catch (err) {
    console.error("Failed to fetch student profile:", err);
    return NextResponse.json(
      { error: "Unable to load profile right now." },
      { status: 500 }
    );
  }
}

export async function getStudentDashboardData(req: Request) {
  const guard = await requireStudentRole(req);
  if (!guard.ok) return guard.response;

  const url = new URL(req.url);
  const requestedEnrollmentId = url.searchParams.get("enrollmentId") ?? "";
  if (
    requestedEnrollmentId &&
    !uuidSchema.safeParse(requestedEnrollmentId).success
  ) {
    return NextResponse.json(
      { error: "Invalid enrollment ID." },
      { status: 400 }
    );
  }

  const sequelize = getSequelize();
  const accountId = guard.user.id;

  try {
    const [accountRows, registrations, enrollments] = await Promise.all([
      sequelize.query<{
        id: string;
        student_number: string | null;
        full_name: string | null;
        email: string;
        status: string;
      }>(
        `SELECT id, student_number, full_name, email, status
         FROM accounts
         WHERE id = $1
         LIMIT 1`,
        { bind: [accountId], type: QueryTypes.SELECT }
      ),
      sequelize.query<{
        id: string;
        reference_no: string | null;
        course_id: string;
        course_title: string;
        branch_id: string;
        branch_name: string;
        status: string;
        remarks: string | null;
        created_at: string;
        updated_at: string;
      }>(
        `SELECT r.id,
                r.reference_no,
                r.course_id,
                c.title AS course_title,
                r.branch_id,
                b.name AS branch_name,
                r.status,
                r.remarks,
                r.created_at,
                r.updated_at
         FROM registrations r
         JOIN courses c ON c.id = r.course_id
         JOIN branches b ON b.id = r.branch_id
         WHERE r.account_id = $1
         ORDER BY r.created_at DESC`,
        { bind: [accountId], type: QueryTypes.SELECT }
      ),
      sequelize.query<{
        id: string;
        course_id: string;
        course_title: string;
        course_description: string | null;
        branch_id: string;
        branch_name: string;
        batch_id: string | null;
        enrolled_at: string;
        status: string;
      }>(
        `SELECT e.id,
                e.course_id,
                c.title AS course_title,
                c.description AS course_description,
                e.branch_id,
                b.name AS branch_name,
                p.batch_id,
                e.created_at AS enrolled_at,
                CASE WHEN p.batch_id IS NOT NULL THEN 'active' ELSE 'awaiting_batch' END AS status
         FROM enrollments e
         JOIN registrations r ON r.id = e.registration_id
         JOIN courses c ON c.id = e.course_id
         JOIN branches b ON b.id = e.branch_id
         LEFT JOIN LATERAL (
           SELECT batch_id
           FROM placements
           WHERE enrollment_id = e.id AND active = true
           ORDER BY created_at DESC
           LIMIT 1
         ) p ON true
         WHERE r.account_id = $1
         ORDER BY e.created_at DESC`,
        { bind: [accountId], type: QueryTypes.SELECT }
      ),
    ]);

    const selectedEnrollment =
      enrollments.find((e) => e.id === requestedEnrollmentId) ??
      enrollments[0] ??
      null;
    const activeEnrId = selectedEnrollment?.id ?? null;

    const [
      attendanceSummaryRows,
      upcomingClasses,
      nextExamRows,
      recentNotifications,
      unreadRows,
      notices,
      certificatesCountRows,
    ] = await Promise.all([
      activeEnrId
        ? sequelize.query<{
            total: number;
            present: number;
            absent: number;
            late: number;
            excused: number;
          }>(
            `SELECT COUNT(*)::int AS total,
                    COUNT(*) FILTER (WHERE att.status = 'present')::int AS present,
                    COUNT(*) FILTER (WHERE att.status = 'absent')::int AS absent,
                    COUNT(*) FILTER (WHERE att.status = 'late')::int AS late,
                    COUNT(*) FILTER (WHERE att.status = 'excused')::int AS excused
             FROM attendance att
             JOIN class_sessions cs ON cs.id = att.session
             JOIN placements p ON p.id = att.placement
             WHERE p.enrollment_id = $1
               AND cs.status <> 'cancelled'`,
            { bind: [activeEnrId], type: QueryTypes.SELECT }
          )
        : Promise.resolve([
            { total: 0, present: 0, absent: 0, late: 0, excused: 0 },
          ]),
      activeEnrId
        ? sequelize.query(
            `SELECT cs.id,
                    cs.session_date::text AS session_date,
                    COALESCE(cs.start_time, bs.start_time) AS start_time,
                    COALESCE(cs.end_time, bs.end_time) AS end_time,
                    COALESCE(cs.room, bs.room) AS room,
                    cs.status,
                    cs.status_note,
                    c.title AS course_title,
                    b.name AS branch_name,
                    p.batch_id,
                    tr.full_name AS trainer_name
             FROM class_sessions cs
             JOIN placements p ON p.batch_id = cs.batch_id AND p.active = true
             JOIN enrollments e ON e.id = p.enrollment_id
             JOIN courses c ON c.id = e.course_id
             JOIN branches b ON b.id = e.branch_id
             LEFT JOIN batch_schedules bs ON bs.id = cs.slot
             LEFT JOIN accounts tr ON tr.id = cs.trainer_id
             WHERE e.id = $1
               AND cs.status <> 'cancelled'
               AND (cs.session_date IS NULL OR cs.session_date >= CURRENT_DATE)
             ORDER BY cs.session_date ASC NULLS LAST, COALESCE(cs.start_time, bs.start_time) ASC NULLS LAST
             LIMIT 3`,
            { bind: [activeEnrId], type: QueryTypes.SELECT }
          )
        : Promise.resolve([]),
      activeEnrId
        ? sequelize.query(
            `SELECT ea.id,
                    COALESCE(ex.title, c.title || ' Exam') AS title,
                    ex.exam_date::text AS exam_date,
                    ex.start_time,
                    ex.end_time,
                    ex.venue,
                    ex.status AS exam_status,
                    ea.status AS attempt_status,
                    c.title AS course_title
             FROM exam_attempts ea
             JOIN exams ex ON ex.id = ea.exam
             JOIN enrollments e ON e.id = ea.enrollment
             JOIN courses c ON c.id = e.course_id
             WHERE e.id = $1
               AND ex.status IN ('scheduled', 'ongoing')
             ORDER BY ex.exam_date ASC NULLS LAST, ea.created_at ASC
             LIMIT 1`,
            { bind: [activeEnrId], type: QueryTypes.SELECT }
          )
        : Promise.resolve([]),
      sequelize.query(
        `SELECT n.id, n.category, n.title, n.body, n.link_tab, n.created_at,
                (nr.read_at IS NOT NULL) AS is_read,
                nr.read_at
         FROM notifications n
         LEFT JOIN notification_reads nr
           ON nr.notification_id = n.id AND nr.account_id = $1
         WHERE n.account_id = $1
            OR n.course_id IN (
              SELECT e.course_id FROM enrollments e
              JOIN registrations r ON r.id = e.registration_id
              WHERE r.account_id = $1
            )
            OR n.batch_id IN (
              SELECT p.batch_id FROM placements p
              JOIN enrollments e ON e.id = p.enrollment_id
              JOIN registrations r ON r.id = e.registration_id
              WHERE r.account_id = $1 AND p.active = true
            )
            OR n.branch_id IN (
              SELECT e.branch_id FROM enrollments e
              JOIN registrations r ON r.id = e.registration_id
              WHERE r.account_id = $1
            )
         ORDER BY n.created_at DESC
         LIMIT 3`,
        { bind: [accountId], type: QueryTypes.SELECT }
      ),
      sequelize.query<{ count: number }>(
        `SELECT COUNT(*)::int AS count
         FROM notifications n
         LEFT JOIN notification_reads nr
           ON nr.notification_id = n.id AND nr.account_id = $1
         WHERE nr.read_at IS NULL
           AND (
             n.account_id = $1
             OR n.course_id IN (
               SELECT e.course_id FROM enrollments e
               JOIN registrations r ON r.id = e.registration_id
               WHERE r.account_id = $1
             )
             OR n.batch_id IN (
               SELECT p.batch_id FROM placements p
               JOIN enrollments e ON e.id = p.enrollment_id
               JOIN registrations r ON r.id = e.registration_id
               WHERE r.account_id = $1 AND p.active = true
             )
             OR n.branch_id IN (
               SELECT e.branch_id FROM enrollments e
               JOIN registrations r ON r.id = e.registration_id
               WHERE r.account_id = $1
             )
           )`,
        { bind: [accountId], type: QueryTypes.SELECT }
      ),
      sequelize
        .query(
          `SELECT n.id, n.scope, n.title, n.body, n.published_at
           FROM notices n
           WHERE n.scope = 'global'
              OR (
                n.scope = 'branch'
                AND n.branch_id IN (
                  SELECT branch_id FROM registrations WHERE account_id = $1
                  UNION
                  SELECT e.branch_id FROM enrollments e
                  JOIN registrations r ON r.id = e.registration_id
                  WHERE r.account_id = $1
                )
              )
           ORDER BY n.published_at DESC
           LIMIT 10`,
          { bind: [accountId], type: QueryTypes.SELECT }
        )
        .catch(() => []),
      sequelize.query<{ count: number }>(
        `SELECT COUNT(*)::int AS count
         FROM certificates cert
         JOIN enrollments e ON e.id = cert.enrollment
         JOIN registrations r ON r.id = e.registration_id
         WHERE r.account_id = $1 AND cert.status = 'valid'`,
        { bind: [accountId], type: QueryTypes.SELECT }
      ),
    ]);

    const att = attendanceSummaryRows[0] ?? {
      total: 0,
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
    };
    const attended = att.present + att.late;
    const percentage =
      att.total > 0 ? Math.round((attended / att.total) * 100) : null;

    return NextResponse.json({
      student: accountRows[0] ?? {
        id: guard.user.id,
        email: guard.user.email,
        full_name: null,
        student_number: null,
        status: "active",
      },
      roles: guard.roles,
      selectedEnrollmentId: activeEnrId,
      registrations,
      enrollments,
      attendanceSummary: { ...att, attended, percentage },
      upcomingClasses,
      nextExam: nextExamRows[0] ?? null,
      recentNotifications,
      unreadNotificationsCount: unreadRows[0]?.count ?? 0,
      validCertificatesCount: certificatesCountRows[0]?.count ?? 0,
      notices,
    });
  } catch (err) {
    console.error("Failed to fetch student dashboard:", err);
    return NextResponse.json(
      { error: "Unable to load student dashboard right now." },
      { status: 500 }
    );
  }
}

export async function getStudentSchedule(req: Request) {
  const guard = await requireStudentRole(req);
  if (!guard.ok) return guard.response;

  const url = new URL(req.url);
  const enrollmentId = url.searchParams.get("enrollmentId") ?? "";
  const statusFilter = url.searchParams.get("status") ?? "all";
  if (enrollmentId && !uuidSchema.safeParse(enrollmentId).success) {
    return NextResponse.json(
      { error: "Invalid enrollment ID." },
      { status: 400 }
    );
  }

  try {
    const sequelize = getSequelize();
    const params: unknown[] = [guard.user.id];
    let enrClause = "";
    if (enrollmentId) {
      params.push(enrollmentId);
      enrClause = `AND e.id = $${params.length}`;
    }
    let statusClause = "";
    if (["scheduled", "cancelled", "rescheduled", "completed"].includes(statusFilter)) {
      params.push(statusFilter);
      statusClause = `AND cs.status = $${params.length}`;
    }

    const sessions = await sequelize.query<{
      id: string;
      enrollment_id: string;
      batch_id: string | null;
      session_date: string | null;
      start_time: string | null;
      end_time: string | null;
      room: string | null;
      status: string;
      status_note: string | null;
      course_title: string;
      branch_name: string;
      trainer_name: string | null;
    }>(
      `SELECT cs.id,
              e.id AS enrollment_id,
              p.batch_id,
              cs.session_date::text AS session_date,
              COALESCE(cs.start_time, bs.start_time) AS start_time,
              COALESCE(cs.end_time, bs.end_time) AS end_time,
              COALESCE(cs.room, bs.room) AS room,
              cs.status,
              cs.status_note,
              c.title AS course_title,
              b.name AS branch_name,
              tr.full_name AS trainer_name
       FROM class_sessions cs
       LEFT JOIN batch_schedules bs ON bs.id = cs.slot
       JOIN placements p ON (p.batch_id = cs.batch_id OR p.batch_id = bs.batch_id) AND p.active = true
       JOIN enrollments e ON e.id = p.enrollment_id
       JOIN registrations r ON r.id = e.registration_id
       JOIN courses c ON c.id = e.course_id
       JOIN branches b ON b.id = e.branch_id
       LEFT JOIN accounts tr ON tr.id = COALESCE(cs.trainer_id, bs.instructor_id)
       WHERE r.account_id = $1
         ${enrClause}
         ${statusClause}
       ORDER BY cs.session_date DESC NULLS LAST, COALESCE(cs.start_time, bs.start_time) ASC NULLS LAST`,
      { bind: params, type: QueryTypes.SELECT }
    );

    const todayStr = new Date().toISOString().slice(0, 10);
    const upcoming = sessions
      .filter((s) => !s.session_date || s.session_date >= todayStr)
      .sort((a, b) => (a.session_date ?? "9999").localeCompare(b.session_date ?? "9999"));
    const previous = sessions.filter(
      (s) => Boolean(s.session_date) && (s.session_date as string) < todayStr
    );

    return NextResponse.json({ schedule: sessions, upcoming, previous });
  } catch (err) {
    console.error("Failed to fetch student schedule:", err);
    return NextResponse.json(
      { error: "Unable to load schedule right now." },
      { status: 500 }
    );
  }
}

export async function getStudentAttendance(req: Request) {
  const guard = await requireStudentRole(req);
  if (!guard.ok) return guard.response;

  const url = new URL(req.url);
  const enrollmentId = url.searchParams.get("enrollmentId") ?? "";
  if (enrollmentId && !uuidSchema.safeParse(enrollmentId).success) {
    return NextResponse.json(
      { error: "Invalid enrollment ID." },
      { status: 400 }
    );
  }

  try {
    const sequelize = getSequelize();
    const params: unknown[] = [guard.user.id];
    let enrClause = "";
    if (enrollmentId) {
      params.push(enrollmentId);
      enrClause = `AND e.id = $${params.length}`;
    }

    const records = await sequelize.query<{
      id: string;
      enrollment_id: string;
      session: string;
      status: string;
      session_date: string | null;
      recorded_at: string;
      room: string | null;
      start_time: string | null;
      end_time: string | null;
      course_title: string;
      branch_name: string;
    }>(
      `SELECT att.session || ':' || att.placement AS id,
              e.id AS enrollment_id,
              att.session,
              att.status,
              COALESCE(cs.session_date::text, to_char(att.recorded_at, 'YYYY-MM-DD')) AS session_date,
              att.recorded_at,
              COALESCE(cs.room, bs.room) AS room,
              COALESCE(cs.start_time, bs.start_time) AS start_time,
              COALESCE(cs.end_time, bs.end_time) AS end_time,
              c.title AS course_title,
              b.name AS branch_name
       FROM attendance att
       JOIN class_sessions cs ON cs.id = att.session
       LEFT JOIN batch_schedules bs ON bs.id = cs.slot
       JOIN placements p ON p.id = att.placement
       JOIN enrollments e ON e.id = p.enrollment_id
       JOIN registrations r ON r.id = e.registration_id
       JOIN courses c ON c.id = e.course_id
       JOIN branches b ON b.id = e.branch_id
       WHERE r.account_id = $1
         AND cs.status <> 'cancelled'
         ${enrClause}
       ORDER BY COALESCE(cs.session_date, att.recorded_at::date) DESC, att.recorded_at DESC`,
      { bind: params, type: QueryTypes.SELECT }
    );

    const total = records.length;
    const present = records.filter((r) => r.status === "present").length;
    const late = records.filter((r) => r.status === "late").length;
    const absent = records.filter((r) => r.status === "absent").length;
    const excused = records.filter((r) => r.status === "excused").length;
    const attended = present + late;
    const percentage = total > 0 ? Math.round((attended / total) * 100) : null;

    return NextResponse.json({
      summary: { total, present, late, absent, excused, attended, percentage },
      attendance: records,
    });
  } catch (err) {
    console.error("Failed to fetch student attendance:", err);
    return NextResponse.json(
      { error: "Unable to load attendance right now." },
      { status: 500 }
    );
  }
}

export async function getStudentExams(req: Request) {
  const guard = await requireStudentRole(req);
  if (!guard.ok) return guard.response;

  const url = new URL(req.url);
  const enrollmentId = url.searchParams.get("enrollmentId") ?? "";
  if (enrollmentId && !uuidSchema.safeParse(enrollmentId).success) {
    return NextResponse.json(
      { error: "Invalid enrollment ID." },
      { status: 400 }
    );
  }

  try {
    const sequelize = getSequelize();
    const params: unknown[] = [guard.user.id];
    let enrClause = "";
    if (enrollmentId) {
      params.push(enrollmentId);
      enrClause = `AND e.id = $${params.length}`;
    }

    const exams = await sequelize.query<{
      id: string;
      enrollment_id: string;
      exam: string;
      title: string;
      exam_date: string | null;
      start_time: string | null;
      end_time: string | null;
      venue: string | null;
      instructions: string | null;
      exam_status: string;
      attempt_no: number;
      attempt_status: string;
      is_makeup: boolean;
      linked_attempt_id: string | null;
      maximum: number;
      course_title: string;
      branch_name: string;
    }>(
      `SELECT ea.id,
              e.id AS enrollment_id,
              ea.exam,
              COALESCE(ex.title, c.title || ' Assessment') AS title,
              ex.exam_date::text AS exam_date,
              ex.start_time,
              ex.end_time,
              ex.venue,
              ex.instructions,
              ex.status AS exam_status,
              ea.attempt_no,
              ea.status AS attempt_status,
              ea.is_makeup,
              ea.linked_attempt_id,
              ex.maximum,
              c.title AS course_title,
              b.name AS branch_name
       FROM exam_attempts ea
       JOIN exams ex ON ex.id = ea.exam
       JOIN enrollments e ON e.id = ea.enrollment
       JOIN registrations r ON r.id = e.registration_id
       JOIN courses c ON c.id = e.course_id
       JOIN branches b ON b.id = e.branch_id
       WHERE r.account_id = $1
         ${enrClause}
       ORDER BY ex.exam_date DESC NULLS LAST, ea.created_at DESC`,
      { bind: params, type: QueryTypes.SELECT }
    );

    const upcoming = exams.filter(
      (ex) => ex.exam_status === "scheduled" || ex.exam_status === "ongoing"
    );
    const completed = exams.filter(
      (ex) => ex.exam_status === "completed" || ex.exam_status === "cancelled"
    );

    return NextResponse.json({ exams, upcoming, completed });
  } catch (err) {
    console.error("Failed to fetch student exams:", err);
    return NextResponse.json(
      { error: "Unable to load exams right now." },
      { status: 500 }
    );
  }
}

export async function getStudentResults(req: Request) {
  const guard = await requireStudentRole(req);
  if (!guard.ok) return guard.response;

  const url = new URL(req.url);
  const enrollmentId = url.searchParams.get("enrollmentId") ?? "";
  if (enrollmentId && !uuidSchema.safeParse(enrollmentId).success) {
    return NextResponse.json(
      { error: "Invalid enrollment ID." },
      { status: 400 }
    );
  }

  try {
    const sequelize = getSequelize();
    const params: unknown[] = [guard.user.id];
    let enrClause = "";
    if (enrollmentId) {
      params.push(enrollmentId);
      enrClause = `AND e.id = $${params.length}`;
    }

    const results = await sequelize.query(
      `SELECT ea.id,
              e.id AS enrollment_id,
              ea.exam,
              COALESCE(ex.title, c.title || ' Assessment') AS exam_title,
              ex.exam_date::text AS exam_date,
              ea.attempt_no,
              ea.status,
              ea.marks_obtained,
              ea.is_absent,
              ea.is_makeup,
              ea.linked_attempt_id,
              ea.result_outcome,
              ea.created_at,
              ex.maximum,
              cv.course AS course_id,
              c.title AS course_title,
              rr.status AS review_status,
              rr.resolution_notes AS review_resolution_notes
       FROM exam_attempts ea
       JOIN exams ex ON ex.id = ea.exam
       JOIN curriculum_versions cv ON cv.id = ex.edition
       JOIN enrollments e ON e.id = ea.enrollment
       JOIN registrations r ON r.id = e.registration_id
       JOIN courses c ON c.id = e.course_id
       LEFT JOIN LATERAL (
         SELECT status, resolution_notes
         FROM result_reviews
         WHERE exam_attempt_id = ea.id
         ORDER BY created_at DESC
         LIMIT 1
       ) rr ON true
       WHERE r.account_id = $1
         AND ea.status = 'published'
         ${enrClause}
       ORDER BY ex.exam_date DESC NULLS LAST, ea.created_at DESC`,
      { bind: params, type: QueryTypes.SELECT }
    );
    return NextResponse.json({ results });
  } catch (err) {
    console.error("Failed to fetch student results:", err);
    return NextResponse.json(
      { error: "Unable to load results right now." },
      { status: 500 }
    );
  }
}

export async function getStudentCertificates(req: Request) {
  const guard = await requireStudentRole(req);
  if (!guard.ok) return guard.response;

  try {
    const sequelize = getSequelize();
    const certificates = await sequelize.query(
      `SELECT cert.id,
              cert.enrollment,
              cert.award_type,
              cert.verification_code,
              cert.status,
              cert.digest,
              cert.issued_at,
              cert.revoked_reason,
              cert.revoked_at,
              cert.replaces,
              c.title AS course_title,
              b.name AS branch_name
       FROM certificates cert
       JOIN enrollments e ON e.id = cert.enrollment
       JOIN registrations r ON r.id = e.registration_id
       JOIN courses c ON c.id = e.course_id
       JOIN branches b ON b.id = e.branch_id
       WHERE r.account_id = $1
       ORDER BY cert.issued_at DESC`,
      { bind: [guard.user.id], type: QueryTypes.SELECT }
    );
    return NextResponse.json({ certificates });
  } catch (err) {
    console.error("Failed to fetch student certificates:", err);
    return NextResponse.json(
      { error: "Unable to load certificates right now." },
      { status: 500 }
    );
  }
}

export async function downloadStudentCertificatePdf(req: Request, id: string) {
  const guard = await requireStudentRole(req);
  if (!guard.ok) return guard.response;

  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid certificate ID." },
      { status: 400 }
    );
  }

  try {
    const sequelize = getSequelize();
    const rows = await sequelize.query<{
      id: string;
      award_type: string;
      verification_code: string;
      status: string;
      digest: string | null;
      issued_at: string;
      revoked_reason: string | null;
      full_name: string | null;
      email: string;
      student_number: string | null;
      course_title: string;
      branch_name: string;
    }>(
      `SELECT cert.id,
              cert.award_type,
              cert.verification_code,
              cert.status,
              cert.digest,
              cert.issued_at,
              cert.revoked_reason,
              a.full_name,
              a.email,
              a.student_number,
              c.title AS course_title,
              b.name AS branch_name
       FROM certificates cert
       JOIN enrollments e ON e.id = cert.enrollment
       JOIN registrations r ON r.id = e.registration_id
       JOIN accounts a ON a.id = r.account_id
       JOIN courses c ON c.id = e.course_id
       JOIN branches b ON b.id = e.branch_id
       WHERE cert.id = $1
         AND r.account_id = $2
       LIMIT 1`,
      { bind: [id, guard.user.id], type: QueryTypes.SELECT }
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Certificate not found." },
        { status: 404 }
      );
    }

    const cert = rows[0];
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ??
      new URL(req.url).origin ??
      "http://localhost:3000";
    const verifyUrl = `${siteUrl.replace(/\/$/, "")}/verify?code=${encodeURIComponent(
      cert.verification_code
    )}`;

    const pdfBytes = await generateCertificatePdf({
      verificationCode: cert.verification_code,
      awardType: cert.award_type,
      recipientName: cert.full_name || cert.student_number || "KSDF Learner",
      studentNumber: cert.student_number,
      courseTitle: cert.course_title,
      branchName: cert.branch_name,
      issuedAt: cert.issued_at,
      status: cert.status,
      revokedReason: cert.revoked_reason,
      digest: cert.digest,
      verifyUrl,
    });

    const safeFileCode = cert.verification_code.replace(/[^A-Za-z0-9-_]/g, "");
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="KSDF-Certificate-${safeFileCode}.pdf"`,
        "Content-Length": String(pdfBytes.byteLength),
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Failed to generate certificate PDF:", err);
    return NextResponse.json(
      { error: "Unable to generate certificate PDF right now." },
      { status: 500 }
    );
  }
}

export async function getStudentNotifications(req: Request) {
  const guard = await requireStudentRole(req);
  if (!guard.ok) return guard.response;

  const url = new URL(req.url);
  const filter = url.searchParams.get("filter") ?? "all";
  const accountId = guard.user.id;

  const readFilterClause =
    filter === "unread"
      ? "AND nr.read_at IS NULL"
      : filter === "read"
        ? "AND nr.read_at IS NOT NULL"
        : "";

  try {
    const sequelize = getSequelize();
    const [notifications, unreadRows] = await Promise.all([
      sequelize.query(
        `SELECT n.id, n.category, n.title, n.body, n.link_tab, n.created_at,
                (nr.read_at IS NOT NULL) AS is_read,
                nr.read_at,
                c.title AS course_title,
                b.name AS branch_name
         FROM notifications n
         LEFT JOIN notification_reads nr
           ON nr.notification_id = n.id AND nr.account_id = $1
         LEFT JOIN courses c ON c.id = n.course_id
         LEFT JOIN branches b ON b.id = n.branch_id
         WHERE (
           n.account_id = $1
           OR n.course_id IN (
             SELECT e.course_id FROM enrollments e
             JOIN registrations r ON r.id = e.registration_id
             WHERE r.account_id = $1
           )
           OR n.batch_id IN (
             SELECT p.batch_id FROM placements p
             JOIN enrollments e ON e.id = p.enrollment_id
             JOIN registrations r ON r.id = e.registration_id
             WHERE r.account_id = $1 AND p.active = true
           )
           OR n.branch_id IN (
             SELECT e.branch_id FROM enrollments e
             JOIN registrations r ON r.id = e.registration_id
             WHERE r.account_id = $1
           )
         )
         ${readFilterClause}
         ORDER BY n.created_at DESC
         LIMIT 100`,
        { bind: [accountId], type: QueryTypes.SELECT }
      ),
      sequelize.query<{ count: number }>(
        `SELECT COUNT(*)::int AS count
         FROM notifications n
         LEFT JOIN notification_reads nr
           ON nr.notification_id = n.id AND nr.account_id = $1
         WHERE nr.read_at IS NULL
           AND (
             n.account_id = $1
             OR n.course_id IN (
               SELECT e.course_id FROM enrollments e
               JOIN registrations r ON r.id = e.registration_id
               WHERE r.account_id = $1
             )
             OR n.batch_id IN (
               SELECT p.batch_id FROM placements p
               JOIN enrollments e ON e.id = p.enrollment_id
               JOIN registrations r ON r.id = e.registration_id
               WHERE r.account_id = $1 AND p.active = true
             )
             OR n.branch_id IN (
               SELECT e.branch_id FROM enrollments e
               JOIN registrations r ON r.id = e.registration_id
               WHERE r.account_id = $1
             )
           )`,
        { bind: [accountId], type: QueryTypes.SELECT }
      ),
    ]);

    return NextResponse.json({
      notifications,
      unreadCount: unreadRows[0]?.count ?? 0,
    });
  } catch (err) {
    console.error("Failed to fetch notifications:", err);
    return NextResponse.json(
      { error: "Unable to load notifications right now." },
      { status: 500 }
    );
  }
}

export async function markStudentNotificationRead(req: Request, id: string) {
  const guard = await requireStudentRole(req);
  if (!guard.ok) return guard.response;

  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid notification ID." },
      { status: 400 }
    );
  }

  try {
    const sequelize = getSequelize();
    // Verify the student is an authorized recipient of this notification
    const visible = await sequelize.query<{ id: string }>(
      `SELECT n.id
       FROM notifications n
       WHERE n.id = $1
         AND (
           n.account_id = $2
           OR n.course_id IN (
             SELECT e.course_id FROM enrollments e
             JOIN registrations r ON r.id = e.registration_id
             WHERE r.account_id = $2
           )
           OR n.batch_id IN (
             SELECT p.batch_id FROM placements p
             JOIN enrollments e ON e.id = p.enrollment_id
             JOIN registrations r ON r.id = e.registration_id
             WHERE r.account_id = $2 AND p.active = true
           )
           OR n.branch_id IN (
             SELECT e.branch_id FROM enrollments e
             JOIN registrations r ON r.id = e.registration_id
             WHERE r.account_id = $2
           )
         )
       LIMIT 1`,
      { bind: [id, guard.user.id], type: QueryTypes.SELECT }
    );

    if (visible.length === 0) {
      return NextResponse.json(
        { error: "Notification not found." },
        { status: 404 }
      );
    }

    await sequelize.query(
      `INSERT INTO notification_reads (notification_id, account_id, read_at)
       VALUES ($1, $2, now())
       ON CONFLICT (notification_id, account_id) DO NOTHING`,
      { bind: [id, guard.user.id] }
    );

    return NextResponse.json({ ok: true, id, is_read: true });
  } catch (err) {
    console.error("Failed to mark notification read:", err);
    return NextResponse.json(
      { error: "Unable to update notification right now." },
      { status: 500 }
    );
  }
}

export async function applyForCourse(req: Request) {
  const guard = await requireStudentRole(req);
  if (!guard.ok) return guard.response;

  const body = await req.json().catch(() => null);
  const parsed = applySchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message;
    return NextResponse.json(
      { error: firstIssue ?? "Please select a valid course, center, and confirm consent." },
      { status: 400 }
    );
  }

  const { courseId, branchId, consentGiven } = parsed.data;
  const sequelize = getSequelize();

  try {
    const result = await sequelize.transaction(async (t) => {
      const courseRows = await sequelize.query<{ id: string; title: string }>(
        `SELECT id, title FROM courses WHERE id = :courseId AND published = true LIMIT 1`,
        { type: QueryTypes.SELECT, replacements: { courseId }, transaction: t }
      );
      if (courseRows.length === 0) {
        return { kind: "course_not_found" as const };
      }

      const branchRows = await sequelize.query<{ id: string; name: string }>(
        `SELECT id, name FROM branches WHERE id = :branchId AND active = true LIMIT 1`,
        { type: QueryTypes.SELECT, replacements: { branchId }, transaction: t }
      );
      if (branchRows.length === 0) {
        return { kind: "branch_not_found" as const };
      }

      const assignmentRows = await sequelize.query<{ active: boolean }>(
        `SELECT active FROM branch_courses
         WHERE branch_id = :branchId AND course_id = :courseId
         LIMIT 1`,
        {
          type: QueryTypes.SELECT,
          replacements: { branchId, courseId },
          transaction: t,
        }
      );
      if (assignmentRows.length > 0 && !assignmentRows[0].active) {
        return { kind: "not_offered" as const };
      }

      const referenceNo = `KSDF-APP-${crypto
        .randomBytes(4)
        .toString("hex")
        .toUpperCase()}`;

      const [registration] = await sequelize.query<{
        id: string;
        reference_no: string;
        status: string;
        created_at: string;
      }>(
        `INSERT INTO registrations (account_id, course_id, branch_id, status, consent_given, reference_no)
         VALUES (:accountId, :courseId, :branchId, 'pending', :consentGiven, :referenceNo)
         RETURNING id, reference_no, status, created_at`,
        {
          type: QueryTypes.SELECT,
          replacements: {
            accountId: guard.user.id,
            courseId,
            branchId,
            consentGiven,
            referenceNo,
          },
          transaction: t,
        }
      );

      await sequelize.query(
        `INSERT INTO notifications (account_id, category, title, body, link_tab)
         VALUES (:accountId, 'application', :title, :body, 'applications')`,
        {
          replacements: {
            accountId: guard.user.id,
            title: `Application received (${referenceNo})`,
            body: `Your application for ${courseRows[0].title} at ${branchRows[0].name} has been submitted and is pending review.`,
          },
          transaction: t,
        }
      );

      await writeAuditEvent({
        actor: guard.user.id,
        action: "student.application.submitted",
        target: registration.id,
        targetRef: referenceNo,
        metadata: { courseId, branchId },
        transaction: t,
      });

      return { kind: "created" as const, registration };
    });

    if (result.kind === "course_not_found") {
      return NextResponse.json(
        { error: "Selected course is not currently available." },
        { status: 404 }
      );
    }
    if (result.kind === "branch_not_found") {
      return NextResponse.json(
        { error: "Selected training center is not currently active." },
        { status: 404 }
      );
    }
    if (result.kind === "not_offered") {
      return NextResponse.json(
        { error: "This course is not currently offered at the selected center." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { registration: result.registration },
      { status: 201 }
    );
  } catch (err) {
    const pgCode =
      (err as { original?: { code?: string }; parent?: { code?: string } })
        ?.original?.code ??
      (err as { parent?: { code?: string } })?.parent?.code;
    if (pgCode === "23505") {
      return NextResponse.json(
        { error: "You already have an active application for this course." },
        { status: 409 }
      );
    }
    console.error("Student apply error:", err);
    return NextResponse.json(
      { error: "Unable to submit application right now." },
      { status: 500 }
    );
  }
}

export async function withdrawRegistration(req: Request, id: string) {
  const guard = await requireStudentRole(req);
  if (!guard.ok) return guard.response;

  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid application ID." },
      { status: 400 }
    );
  }

  const sequelize = getSequelize();
  try {
    const outcome = await sequelize.transaction(async (t) => {
      const rows = await sequelize.query<{
        id: string;
        status: string;
        reference_no: string | null;
      }>(
        `SELECT id, status, reference_no
         FROM registrations
         WHERE id = :id AND account_id = :accountId
         FOR UPDATE`,
        {
          type: QueryTypes.SELECT,
          replacements: { id, accountId: guard.user.id },
          transaction: t,
        }
      );

      if (rows.length === 0) {
        return { kind: "not_found" as const };
      }

      const currentStatus = rows[0].status.toLowerCase();
      if (!["pending", "waitlisted", "approved"].includes(currentStatus)) {
        return { kind: "invalid_status" as const, status: rows[0].status };
      }

      await sequelize.query(
        `UPDATE registrations
         SET status = 'withdrawn', updated_at = now()
         WHERE id = :id`,
        { replacements: { id }, transaction: t }
      );

      await sequelize.query(
        `UPDATE seat_holds
         SET status = 'released'
         WHERE registration_id = :id AND status = 'active'`,
        { replacements: { id }, transaction: t }
      );

      await sequelize.query(
        `INSERT INTO notifications (account_id, category, title, body, link_tab)
         VALUES (:accountId, 'application', :title, :body, 'applications')`,
        {
          replacements: {
            accountId: guard.user.id,
            title: `Application withdrawn${rows[0].reference_no ? ` (${rows[0].reference_no})` : ""}`,
            body: "Your application has been withdrawn as requested.",
          },
          transaction: t,
        }
      );

      await writeAuditEvent({
        actor: guard.user.id,
        action: "student.application.withdrawn",
        target: id,
        targetRef: rows[0].reference_no,
        metadata: { previousStatus: rows[0].status },
        transaction: t,
      });

      return { kind: "withdrawn" as const };
    });

    if (outcome.kind === "not_found") {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }
    if (outcome.kind === "invalid_status") {
      return NextResponse.json(
        { error: `Cannot withdraw an application with status '${outcome.status}'.` },
        { status: 409 }
      );
    }

    return NextResponse.json({ ok: true, id, status: "withdrawn" });
  } catch (err) {
    console.error("Student withdraw error:", err);
    return NextResponse.json(
      { error: "Unable to withdraw application right now." },
      { status: 500 }
    );
  }
}
