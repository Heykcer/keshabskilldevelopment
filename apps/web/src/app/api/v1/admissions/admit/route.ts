import { admitStudent } from "@/controllers/admissionsController";

export async function POST(req: Request) {
  return admitStudent(req);
}
