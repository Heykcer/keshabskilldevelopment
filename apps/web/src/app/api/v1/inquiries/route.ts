import { createInquiry } from "@/server/controllers/crmController";

export async function POST(req: Request) {
  return createInquiry(req);
}
