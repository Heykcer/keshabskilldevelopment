import {
  createCmsRevision,
  listCmsRevisions,
} from "@/server/controllers/cmsController";

export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  return listCmsRevisions(req, slug);
}

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  return createCmsRevision(req, slug);
}
