import { logout } from "@/server/controllers/authController";

export async function POST(req: Request) {
  return logout(req);
}
