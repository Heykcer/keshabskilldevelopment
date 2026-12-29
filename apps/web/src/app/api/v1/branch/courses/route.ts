import { listBranchCourses } from "@/server/controllers/branchOpsController";

export async function GET(req: Request) {
  return listBranchCourses(req);
}
