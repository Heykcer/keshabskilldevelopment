import { updateCrmLead } from "@/server/controllers/crmController";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return updateCrmLead(req, id);
}
