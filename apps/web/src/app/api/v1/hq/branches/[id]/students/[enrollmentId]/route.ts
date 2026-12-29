import { getBranchStudentDetail } from "@/server/controllers/branchesController";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string; enrollmentId: string }> }
) {
  const { id, enrollmentId } = await context.params;
  return getBranchStudentDetail(req, id, enrollmentId);
}
