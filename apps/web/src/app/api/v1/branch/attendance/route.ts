import { saveBranchAttendance } from "@/server/controllers/branchOpsController";

export async function POST(req: Request) {
  return saveBranchAttendance(req);
}
