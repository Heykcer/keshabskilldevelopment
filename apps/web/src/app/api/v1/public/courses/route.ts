import { listPublishedCourses } from "@/server/controllers/publicController";

export async function GET() {
  return listPublishedCourses();
}
