import { getStudentDashboardData } from "@/server/controllers/studentController";

export async function GET(req: Request) {
  return getStudentDashboardData(req);
}
