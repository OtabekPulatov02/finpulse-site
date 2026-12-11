import "server-only";
import { unstable_cache } from "next/cache";
import { supabasePublic } from "@/lib/supabase/public";

export type L3 = { ru?: string; uz?: string; en?: string };
export type Plan = { id: string; sort: number; is_highlighted: boolean; name: L3; price: number | null; price_prefix: L3; currency: string; period: L3; features: (L3 | string)[]; note: L3; cta: L3 };
export type Service = { id: string; slug: string; category: string; sort: number; is_featured: boolean; title: L3; summary: L3; price: number | null; price_prefix: L3; price_unit: L3; price_note: L3; icon?: string | null; link?: string | null };
export type PageItem = { icon?: string; title: L3; text: L3 };
export type PageData = { title?: L3; lede?: L3; items?: PageItem[]; outro?: L3; body?: L3; updated?: string };
export type Theme = { slug: string; name: string; description: string | null; accent: string | null; is_enabled: boolean; is_custom: boolean; settings: ThemeSettings; sort: number };
export type ThemeSettings = { banner?: { enabled?: boolean; text?: L3; link?: string }; show_pricing?: boolean; show_relocation?: boolean; show_faq?: boolean; loader_variant?: "dark" | "light" };
export type SiteData = {
  settings: { active_theme: string; active_loader: string; loader_mode: string; seo: { title?: L3 | string; description?: L3 | string } };
  contacts: { phone: string | null; email: string | null; address: L3 | null; telegram: string | null; instagram: string | null; facebook: string | null; whatsapp: string | null; linkedin: string | null; youtube: string | null; work_hours: L3 | null };
  themes: Theme[]; plans: Plan[]; services: Service[]; faqs: { id: string; question: L3; answer: L3 }[];
  cases: { id: string; title: L3; client: L3; task: L3; solution: L3; result: L3; image_path: string | null; service_slug: string | null }[];
  testimonials: { id: string; author: string; company: string | null; role: L3; quote: L3; avatar_path: string | null }[];
  logos: { id: string; name: string; url: string | null; logo_path: string }[];
  pages: Record<string, PageData>;
  i18n: Record<string, [string, string, string]>;
  loader: { slug: string; dark: unknown; light: unknown } | null;
};

async function load(): Promise<SiteData> {
  const sb = supabasePublic();
  const [s, c, th, pl, sv, tr, fq, cs, ts, lg, pg] = await Promise.all([
    sb.from("site_settings").select("active_theme, active_loader, loader_mode, seo").eq("id", 1).single(),
    sb.from("contacts").select("phone, email, address, telegram, instagram, facebook, whatsapp, linkedin, youtube, work_hours").eq("id", 1).single(),
    sb.from("themes").select("slug, name, description, accent, is_enabled, is_custom, settings, sort").order("sort"),
    sb.from("pricing_plans").select("id, sort, is_highlighted, name, price, price_prefix, currency, period, features, note, cta").eq("is_visible", true).order("sort"),
    sb.from("services").select("id, slug, category, sort, is_featured, title, summary, price, price_prefix, price_unit, price_note, icon, link").eq("is_visible", true).order("sort"),
    sb.from("translations").select("key, ru, uz, en"),
    sb.from("faqs").select("id, question, answer").eq("is_visible", true).order("sort"),
    sb.from("cases").select("id, title, client, task, solution, result, image_path, service_slug").eq("is_published", true).order("sort"),
    sb.from("testimonials").select("id, author, company, role, quote, avatar_path").eq("is_published", true).order("sort"),
    sb.from("client_logos").select("id, name, url, logo_path").eq("is_published", true).order("sort"),
    sb.from("sections").select("key, data, is_visible").like("key", "page_%"),
  ]);
  const settings = (s.data ?? { active_theme: "a", active_loader: "silk", loader_mode: "full", seo: {} }) as SiteData["settings"];
  let loader: SiteData["loader"] = null;
  if (settings.loader_mode !== "off") {
    const { data } = await sb.from("loaders").select("slug, lottie_dark, lottie_light").eq("slug", settings.active_loader).maybeSingle();
    loader = { slug: settings.active_loader, dark: data?.lottie_dark ?? null, light: data?.lottie_light ?? null };
  }
  const i18n: SiteData["i18n"] = {};
  for (const r of tr.data ?? []) i18n[r.key] = [r.ru ?? "", r.uz ?? "", r.en ?? ""];
  return {
    settings, loader, i18n,
    contacts: (c.data ?? {}) as SiteData["contacts"],
    themes: (th.data ?? []) as Theme[], faqs: (fq.data ?? []) as SiteData["faqs"], cases: (cs.data ?? []) as SiteData["cases"], testimonials: (ts.data ?? []) as SiteData["testimonials"], logos: (lg.data ?? []) as SiteData["logos"],
    pages: Object.fromEntries((pg.data ?? []).filter((r) => r.is_visible).map((r) => [r.key.replace(/^page_/, ""), (r.data ?? {}) as PageData])), plans: (pl.data ?? []) as Plan[], services: (sv.data ?? []) as Service[],
  };
}

export const getSiteData = unstable_cache(load, ["site-data-v3"], { tags: ["site"], revalidate: 300 });

/** test hook: uncached load */
export const loadForTest = load;
