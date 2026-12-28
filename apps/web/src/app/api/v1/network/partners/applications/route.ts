import { listPartnerApplications } from "@/server/controllers/networkController";

export async function GET(req: Request) {
  return listPartnerApplications(req);
}
