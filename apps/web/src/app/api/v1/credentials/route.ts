import { listCredentials } from "@/server/controllers/credentialsController";

export async function GET(req: Request) {
  return listCredentials(req);
}
