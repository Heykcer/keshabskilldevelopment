import { listBranchStudents } from "@/server/controllers/branchesController";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return listBranchStudents(req, id);
}
