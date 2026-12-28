import { getHqDashboard } from "@/server/controllers/dashboardController";

export async function GET(req: Request) {
  return getHqDashboard(req);
}
