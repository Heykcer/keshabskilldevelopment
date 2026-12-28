import { getStudentExams } from "@/server/controllers/studentController";

export async function GET(req: Request) {
  return getStudentExams(req);
}
