import { login } from "@/server/controllers/authController";

export async function POST(req: Request) {
  return login(req);
}
