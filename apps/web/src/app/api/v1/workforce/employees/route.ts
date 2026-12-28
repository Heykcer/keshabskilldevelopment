import {
  createEmployee,
  listEmployees,
} from "@/server/controllers/workforceController";

export async function GET(req: Request) {
  return listEmployees(req);
}

export async function POST(req: Request) {
  return createEmployee(req);
}
