import { downloadStudentCertificatePdf } from "@/server/controllers/studentController";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return downloadStudentCertificatePdf(req, id);
}
