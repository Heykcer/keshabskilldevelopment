import { getStudentSchedule } from "@/server/controllers/studentController";

export async function GET(req: Request) {
  return getStudentSchedule(req);
}
