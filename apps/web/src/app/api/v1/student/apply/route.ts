import { applyForCourse } from "@/server/controllers/studentController";

export async function POST(req: Request) {
  return applyForCourse(req);
}
