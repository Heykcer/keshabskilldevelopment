import { getBranchDashboard } from "@/server/controllers/dashboardController";

export async function GET(req: Request) {
  return getBranchDashboard(req);
}
