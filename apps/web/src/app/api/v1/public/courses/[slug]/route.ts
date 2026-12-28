import { getPublishedCourseBySlug } from "@/server/controllers/publicController";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  return getPublishedCourseBySlug(slug);
}
