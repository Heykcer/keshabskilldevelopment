import {
  createCourseEdition,
  listCourseEditions,
} from "@/server/controllers/coursesController";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return listCourseEditions(req, id);
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return createCourseEdition(req, id);
}
