import { getCredentialDocument } from "@/server/controllers/credentialsController";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return getCredentialDocument(req, id);
}
