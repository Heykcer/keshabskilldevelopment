import { reviewPartnerApplication } from "@/server/controllers/networkController";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return reviewPartnerApplication(req, id);
}
