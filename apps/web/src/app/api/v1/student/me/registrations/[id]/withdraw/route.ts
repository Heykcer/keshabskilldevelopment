import { withdrawRegistration } from "@/server/controllers/studentController";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return withdrawRegistration(req, id);
}
