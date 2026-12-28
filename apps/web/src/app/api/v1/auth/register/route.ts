import { register } from "@/server/controllers/authController";

export async function POST(req: Request) {
  return register(req);
}
