import { issueCredential } from "@/server/controllers/credentialsController";

export async function POST(req: Request) {
  return issueCredential(req);
}
