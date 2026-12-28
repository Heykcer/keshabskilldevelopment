import { admitStudent } from "@/server/controllers/admissionsController";

export async function POST(req: Request) {
  return admitStudent(req);
}
