import { revokeCredential } from "@/server/controllers/credentialsController";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return revokeCredential(req, id);
}
