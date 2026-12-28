import { getStudentResults } from "@/server/controllers/studentController";

export async function GET(req: Request) {
  return getStudentResults(req);
}
