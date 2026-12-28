import { transitionCrmLead } from "@/server/controllers/crmController";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return transitionCrmLead(req, id);
}
