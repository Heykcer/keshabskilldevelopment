import { publishCmsPage } from "@/server/controllers/cmsController";

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  return publishCmsPage(req, slug);
}
