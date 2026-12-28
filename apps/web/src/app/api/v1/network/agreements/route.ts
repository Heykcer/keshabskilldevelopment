import { listAgreements } from "@/server/controllers/networkController";

export async function GET(req: Request) {
  return listAgreements(req);
}
