import { hqLogin } from "@/server/controllers/authController";

export async function POST(req: Request) {
  return hqLogin(req);
}
