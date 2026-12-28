import { listCrmLeads } from "@/server/controllers/crmController";

export async function GET(req: Request) {
  return listCrmLeads(req);
}
