import { assignCourseBranches } from "@/server/controllers/coursesController";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return assignCourseBranches(req, id);
}
