import { updateBranch } from "@/server/controllers/branchesController";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return updateBranch(req, id);
}
