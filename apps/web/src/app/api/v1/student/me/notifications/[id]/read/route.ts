import { markStudentNotificationRead } from "@/server/controllers/studentController";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return markStudentNotificationRead(req, id);
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return markStudentNotificationRead(req, id);
}
