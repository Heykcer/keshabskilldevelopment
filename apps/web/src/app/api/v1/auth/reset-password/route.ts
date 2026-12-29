import {
  resetPassword,
  verifyResetToken,
} from "@/server/controllers/authController";

export async function GET(req: Request) {
  return verifyResetToken(req);
}

export async function POST(req: Request) {
  return resetPassword(req);
}
