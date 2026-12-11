import { siteResponse } from "@/lib/site-response";
import type { PageKind } from "@/lib/render-theme";
export const dynamic = "force-dynamic";
export async function GET(req: Request, ctx: { params: Promise<{ slug: string; page: string }> }) {
  const { slug, page } = await ctx.params;
  return siteResponse(req, slug, page as PageKind);
}
