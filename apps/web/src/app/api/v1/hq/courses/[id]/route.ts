import { updateHqCourse } from "@/server/controllers/coursesController";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return updateHqCourse(req, id);
}
