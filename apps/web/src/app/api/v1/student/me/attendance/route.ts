import { getStudentAttendance } from "@/server/controllers/studentController";

export async function GET(req: Request) {
  return getStudentAttendance(req);
}
