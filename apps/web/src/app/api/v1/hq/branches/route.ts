import {
  createBranch,
  listBranchesWithStats,
} from "@/server/controllers/branchesController";

export async function GET(req: Request) {
  return listBranchesWithStats(req);
}

export async function POST(req: Request) {
  return createBranch(req);
}
