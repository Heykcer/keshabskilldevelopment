import { addSupportTicketReply } from "@/server/controllers/supportController";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return addSupportTicketReply(req, id);
}
