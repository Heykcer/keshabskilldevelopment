import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { isValidCmsSlug } from "@/lib/cmsSchema";
import { getPublishedCmsPage } from "@/server/cms/queries";
import { initModels } from "@/server/db/models";
import { getSequelize } from "@/server/db/sequelize";

export async function listPublishedCourses() {
  try {
    const { Course } = initModels();
    const courses = await Course.findAll({
      where: { published: true },
      attributes: ["id", "slug", "title", "created_at"],
      order: [["title", "ASC"]],
    });
    return NextResponse.json({ courses });
  } catch (err) {
    console.error("Failed to fetch public courses:", err);
    return NextResponse.json(
      { error: "Failed to fetch courses" },
      { status: 500 }
    );
  }
}

export async function getPublishedCourseBySlug(slug: string) {
  const cleanSlug = slug.trim();
  if (!cleanSlug) {
    return NextResponse.json(
      { error: "Course slug is required" },
      { status: 400 }
    );
  }

  try {
    const { Course } = initModels();
    const course = await Course.findOne({
      where: { slug: cleanSlug, published: true },
      attributes: ["id", "slug", "title", "created_at"],
    });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    return NextResponse.json({ course });
  } catch (err) {
    console.error("Failed to fetch public course detail:", err);
    return NextResponse.json(
      { error: "Failed to fetch course" },
      { status: 500 }
    );
  }
}

export async function listActiveCenters() {
  try {
    const { Branch } = initModels();
    const centers = await Branch.findAll({
      where: { active: true },
      attributes: ["id", "code", "name", "admission_enabled", "timezone"],
      order: [["name", "ASC"]],
    });
    return NextResponse.json({ centers });
  } catch (err) {
    console.error("Failed to fetch public centers:", err);
    return NextResponse.json(
      { error: "Failed to fetch centers" },
      { status: 500 }
    );
  }
}

export async function getPublicCmsPageBySlug(slug: string) {
  if (!isValidCmsSlug(slug)) {
    return NextResponse.json({ error: "Unknown CMS page" }, { status: 404 });
  }

  const content = await getPublishedCmsPage(slug);
  return NextResponse.json({ slug, content });
}

export async function verifyCertificateByCode(code: string) {
  const cleanCode = code.trim().toUpperCase();
  if (!cleanCode || cleanCode.length > 64) {
    return NextResponse.json(
      { error: "Invalid verification code." },
      { status: 400 }
    );
  }

  try {
    const sequelize = getSequelize();
    const rows = await sequelize.query<{
      verification_code: string;
      award_type: string;
      status: string;
      issued_at: string;
      revoked_reason: string | null;
      student_number: string | null;
      course_title: string;
      branch_name: string;
    }>(
      `SELECT cert.verification_code,
              cert.award_type,
              cert.status,
              cert.issued_at,
              cert.revoked_reason,
              a.student_number,
              c.title AS course_title,
              b.name AS branch_name
       FROM certificates cert
       JOIN enrollments e ON e.id = cert.enrollment
       JOIN registrations r ON r.id = e.registration_id
       JOIN accounts a ON a.id = r.account_id
       JOIN courses c ON c.id = e.course_id
       JOIN branches b ON b.id = e.branch_id
       WHERE upper(cert.verification_code) = $1
       LIMIT 1`,
      { bind: [cleanCode], type: QueryTypes.SELECT }
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Certificate not found." },
        { status: 404 }
      );
    }

    const cert = rows[0];
    return NextResponse.json({
      certificate: {
        code: cert.verification_code,
        awardType: cert.award_type,
        recipientName: cert.student_number ?? "Verified KSDF Learner",
        courseTitle: cert.course_title,
        branchName: cert.branch_name,
        issuedAt: cert.issued_at,
        status: cert.status,
        revokedReason: cert.revoked_reason,
      },
    });
  } catch (err) {
    console.error("Failed to verify certificate:", err);
    return NextResponse.json(
      { error: "Unable to verify certificate right now." },
      { status: 500 }
    );
  }
}
