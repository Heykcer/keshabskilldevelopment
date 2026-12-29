import { getStudentNotifications } from "@/server/controllers/studentController";

export async function GET(req: Request) {
  return getStudentNotifications(req);
}
