import { listBatchStudents } from "@/server/controllers/branchOpsController";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return listBatchStudents(req, id);
}
