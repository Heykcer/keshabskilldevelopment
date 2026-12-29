import {
  createHqCourse,
  listHqCourses,
} from "@/server/controllers/coursesController";

export async function GET(req: Request) {
  return listHqCourses(req);
}

export async function POST(req: Request) {
  return createHqCourse(req);
}
