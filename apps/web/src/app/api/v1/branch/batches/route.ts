import { createBranchBatch } from "@/server/controllers/branchOpsController";

export async function POST(req: Request) {
  return createBranchBatch(req);
}
