import { siteResponse } from "@/lib/site-response";
export const dynamic = "force-dynamic";
export async function GET(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  return siteResponse(req, slug);
}
