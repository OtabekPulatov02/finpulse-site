import "server-only";
import { getSiteData } from "@/lib/site-data";
import { renderTheme, THEME_SLUGS } from "@/lib/render-theme";
import { csp, nonce, BASE_HEADERS } from "@/lib/security";

export async function siteResponse(req: Request, slug?: string) {
  const d = await getSiteData();
  const active = THEME_SLUGS.includes(d.settings.active_theme as never) ? d.settings.active_theme : "a";
  const theme = slug ?? active;
  if (!THEME_SLUGS.includes(theme as never)) return new Response("Not found", { status: 404 });
  const url = new URL(req.url), origin = url.origin;
  const embed = !!slug && url.searchParams.get("embed") === "1";
  const n = nonce();
  const html = (await renderTheme(d, theme, { preview: !!slug, origin, embed })).replaceAll("__NONCE__", n);
  return new Response(html, {
    headers: {
      ...BASE_HEADERS,
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": csp(n, { frameSelf: embed }),
      ...(embed ? { "X-Frame-Options": "SAMEORIGIN" } : {}),
      "Cache-Control": "private, no-store",
    },
  });
}
