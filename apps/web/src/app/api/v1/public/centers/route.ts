import { listActiveCenters } from "@/controllers/publicController";

export async function GET() {
  return listActiveCenters();
}
