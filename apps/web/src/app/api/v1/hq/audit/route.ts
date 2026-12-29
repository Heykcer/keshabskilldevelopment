import { getHqAuditEvents } from "@/server/controllers/dashboardController";

export async function GET(req: Request) {
  return getHqAuditEvents(req);
}
