import { updateBranchRegistration } from "@/server/controllers/branchOpsController";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return updateBranchRegistration(req, id);
}
