import { getStudentCertificates } from "@/server/controllers/studentController";

export async function GET(req: Request) {
  return getStudentCertificates(req);
}
