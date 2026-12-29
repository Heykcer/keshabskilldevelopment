import { forgotPassword } from "@/server/controllers/authController";

export async function POST(req: Request) {
  return forgotPassword(req);
}
