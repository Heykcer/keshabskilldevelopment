import { getStudentProfile } from "@/server/controllers/studentController";

export async function GET(req: Request) {
  return getStudentProfile(req);
}
