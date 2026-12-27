import { listPublishedCourses } from "@/controllers/publicController";

export async function GET() {
  return listPublishedCourses();
}
