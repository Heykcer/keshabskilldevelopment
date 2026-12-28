import { getMe } from "@/server/controllers/authController";

export async function GET(req: Request) {
  return getMe(req);
}
