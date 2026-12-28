import { NextResponse } from "next/server";
import { isValidCmsSlug } from "@/lib/cmsSchema";
import { getPublishedCmsPage } from "@/server/cms/queries";
import { initModels } from "@/server/db/models";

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
