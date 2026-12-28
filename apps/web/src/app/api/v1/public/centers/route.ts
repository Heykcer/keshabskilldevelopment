import { listActiveCenters } from "@/server/controllers/publicController";

export async function GET() {
  return listActiveCenters();
}
