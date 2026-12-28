import { getStudentDashboard } from "@/server/controllers/dashboardController";

export async function GET(req: Request) {
  return getStudentDashboard(req);
}
