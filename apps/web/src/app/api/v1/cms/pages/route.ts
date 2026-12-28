import { listCmsPages } from "@/server/controllers/cmsController";

export async function GET(req: Request) {
  return listCmsPages(req);
}
