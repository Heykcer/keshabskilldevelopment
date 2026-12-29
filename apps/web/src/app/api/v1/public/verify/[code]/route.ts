import { verifyCertificateByCode } from "@/server/controllers/publicController";

export async function GET(
  _req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  return verifyCertificateByCode(code);
}
