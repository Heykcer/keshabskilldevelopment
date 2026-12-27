import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { getAuthUser } from "@/lib/auth";
import { getSequelize } from "@/lib/sequelize";

export async function GET(req: Request) {
  const user = await getAuthUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const sequelize = getSequelize();
    const results = await sequelize.query(
      `SELECT ea.id, ea.exam, ea.enrollment, ea.attempt_no, ea.status, ea.created_at,
              ex.maximum, cv.course AS course_id, c.title AS course_title
       FROM exam_attempts ea
       JOIN exams ex ON ex.id = ea.exam
       JOIN curriculum_versions cv ON cv.id = ex.edition
       JOIN enrollments e ON e.id = ea.enrollment
       JOIN registrations r ON r.id = e.registration_id
       JOIN courses c ON c.id = e.course_id
       WHERE r.account_id = $1
         AND ea.status = 'published'
       ORDER BY ea.created_at DESC`,
      { bind: [user.id], type: QueryTypes.SELECT }
    );
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] });
  }
}
