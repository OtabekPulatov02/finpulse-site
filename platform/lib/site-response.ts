import "server-only";
import { getSiteData } from "@/lib/site-data";
import { renderTheme, THEME_SLUGS, type PageKind } from "@/lib/render-theme";
import { csp, nonce, BASE_HEADERS } from "@/lib/security";

// Rendered pages are memoised per instance until the content changes (the data object is hashed), so most requests skip parsing.
const memo = new Map<string, string>();
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };

export async function siteResponse(req: Request, slug?: string, page: PageKind = "home") {
  const d = await getSiteData();
  const active = THEME_SLUGS.includes(d.settings.active_theme as never) ? d.settings.active_theme : "a";
  const theme = slug ?? active;
  if (!THEME_SLUGS.includes(theme as never)) return new Response("Not found", { status: 404 });
  const url = new URL(req.url), origin = url.origin;
  const embed = !!slug && url.searchParams.get("embed") === "1";
  const n = nonce();
  if (!["home", "accounting", "about", "privacy"].includes(page)) return new Response("Not found", { status: 404 });
  const base = slug ? `/preview/${theme}` : "";
  const key = `${theme}|${page}|${slug ? 1 : 0}|${embed ? 1 : 0}|${origin}|${hash(JSON.stringify(d))}`;
  let tpl = memo.get(key);
  if (!tpl) {
    tpl = await renderTheme(d, theme, { preview: !!slug, origin, embed, page, base });
    if (memo.size > 40) memo.delete(memo.keys().next().value!);
    memo.set(key, tpl);
  }
  const html = tpl.replaceAll("__NONCE__", n);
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
