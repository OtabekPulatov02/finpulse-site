import { readFile } from "node:fs/promises";
import path from "node:path";
import { getSiteData } from "@/lib/site-data";

// The site's active Lottie loader, reused as the admin page-transition loader. ?v=dark|light picks the variant.
export async function GET(req: Request) {
  const v = new URL(req.url).searchParams.get("v") === "light" ? "light" : "dark";
  const d = await getSiteData();
  const slug = d.loader?.slug ?? d.settings.active_loader ?? "silk";
  let anim: unknown = v === "light" ? d.loader?.light : d.loader?.dark;
  if (!anim) {
    for (const s of [slug, "silk"]) {
      try { anim = JSON.parse(await readFile(path.join(process.cwd(), "loaders", `${s}-${v}.json`), "utf8")); break; } catch { /* try next */ }
    }
  }
  return Response.json(anim ?? null, { headers: { "Cache-Control": "private, max-age=600" } });
}
