import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { parse, HTMLElement } from "node-html-parser";
import type { L3, SiteData, Plan, Service } from "@/lib/site-data";
import { LEAD_URL, SUPABASE_URL } from "@/lib/env";
import { walkTexts, applyLayout, ensureIds, type Layout } from "@/lib/theme-texts";

export const THEME_SLUGS = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const DARK_THEMES = new Set(["b"]);
const ROOT = process.cwd();
const tplCache = new Map<string, string>();
const fileCache = new Map<string, unknown>();

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const l3 = (v: L3 | string | null | undefined, lang: keyof L3 = "ru") => (typeof v === "string" ? v : (v?.[lang] || v?.ru || ""));
const tri = (v: L3 | string | null | undefined): [string, string, string] => (typeof v === "string" ? [v, v, v] : [v?.ru ?? "", v?.uz || v?.ru || "", v?.en || v?.ru || ""]);
const NB = " ";
export const fmtMoney = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, NB);
const CUR: Record<string, [string, string, string]> = { UZS: ["сум", "so‘m", "UZS"], USD: ["$", "$", "$"] };
// JSON for an inline <script>: never let data close the tag
const safeJson = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

async function template(slug: string) {
  if (!tplCache.has(slug)) tplCache.set(slug, await readFile(path.join(ROOT, "themes", `${slug}.html`), "utf8"));
  return tplCache.get(slug)!;
}
async function builtinLoader(slug: string, variant: "dark" | "light") {
  const k = `${slug}-${variant}`;
  if (!fileCache.has(k)) {
    try { fileCache.set(k, JSON.parse(await readFile(path.join(ROOT, "loaders", `${k}.json`), "utf8"))); } catch { fileCache.set(k, null); }
  }
  return fileCache.get(k);
}

function phoneHref(p: string) { const d = p.replace(/[^\d+]/g, ""); return d.startsWith("+") ? d : `+${d}`; }
function tgLink(t: string | null) {
  const h = (t || "finpulse_support_bot").replace(/^@|^https?:\/\/t\.me\//, "").replace(/[^A-Za-z0-9_]/g, "");
  return `<a href="https://t.me/${h}" rel="noopener">@${h}</a>`;
}

type Dict = Record<string, [string, string, string]>;

function pricingHtml(d: SiteData, slug: string, dict: Dict) {
  const s = d.themes.find((t) => t.slug === slug)?.settings ?? {};
  if (s.show_pricing === false || (!d.plans.length && !d.services.length)) return "";
  const key = (k: string, v: L3 | string | null | undefined) => { dict[k] = tri(v); return `data-i18n="${k}"`; };
  const T = (k: string, fb: string) => `<span data-i18n="${k}">${esc(dict[k]?.[0] || fb)}</span>`;
  const price = (p: { id: string; price: number | null; price_prefix: L3 }, unit: L3 | null, cur = "UZS", base: string) => {
    if (p.price == null) return `<em class="is-req" data-i18n="pricing.on_request">${esc(dict["pricing.on_request"]?.[0] || "по запросу")}</em>`;
    const pre = l3(p.price_prefix);
    const c = CUR[cur] ?? [cur, cur, cur];
    const u = unit ? tri(unit) : (["", "", ""] as [string, string, string]);
    dict[`${base}.money`] = [0, 1, 2].map((i) => `${tri(p.price_prefix)[i]} ${fmtMoney(p.price!)} ${c[i]}${u[i] ? " " + u[i] : ""}`.trim()) as [string, string, string];
    return `<em data-i18n="${base}.money">${esc(`${pre} ${fmtMoney(p.price)} ${c[0]}${u[0] ? " " + u[0] : ""}`.trim())}</em>`;
  };
  const plan = (p: Plan) => {
    const b = `db.plan.${p.id}`;
    const feats = (p.features ?? []).map((f, i) => `<li ${key(`${b}.f${i}`, f as L3 | string)}>${esc(l3(f as L3 | string))}</li>`).join("");
    const c = CUR[p.currency] ?? [p.currency, p.currency, p.currency];
    const pr = p.price == null ? `<b data-i18n="pricing.on_request">${esc(dict["pricing.on_request"]?.[0] || "по запросу")}</b>` :
      `<span ${key(`${b}.pre`, p.price_prefix)}>${esc(l3(p.price_prefix))}</span><b>${fmtMoney(p.price)}</b><span data-i18n="${b}.cur">${esc(c[0])}</span><span ${key(`${b}.per`, p.period)}>${esc(l3(p.period))}</span>`;
    dict[`${b}.cur`] = c;
    const name = l3(p.name);
    return `<article class="fp-plan${p.is_highlighted ? " is-hl" : ""}">${p.is_highlighted ? `<span class="fp-tag" data-i18n="pricing.popular">${esc(dict["pricing.popular"]?.[0] || "Чаще выбирают")}</span>` : ""}
<h3 ${key(`${b}.name`, p.name)}>${esc(name)}</h3><p class="fp-price">${pr}</p><ul class="fp-feat">${feats}</ul>${l3(p.note) ? `<p class="fp-note" ${key(`${b}.note`, p.note)}>${esc(l3(p.note))}</p>` : ""}
<a class="fp-btn" href="#contact" data-fp-lead="${esc(name)}" ${key(`${b}.cta`, l3(p.cta) ? p.cta : { ru: "Выбрать тариф", uz: "Tarifni tanlash", en: "Choose plan" })}>${esc(l3(p.cta) || "Выбрать тариф")}</a></article>`;
  };
  const svc = (x: Service, showPrice = true) => {
    const b = `db.svc.${x.id}`;
    const sum = l3(x.summary);
    return `<li><b ${key(`${b}.t`, x.title)}>${esc(l3(x.title))}</b>${showPrice ? price(x, x.price_unit && l3(x.price_unit) ? x.price_unit : null, "UZS", b) : ""}${sum ? `<p ${key(`${b}.s`, x.summary)}>${esc(sum)}</p>` : ""}</li>`;
  };
  const extra = d.services.filter((x) => x.category === "extra");
  // a list where nothing has a price says "on request" once, not on every line
  const list = (arr: Service[], title: string) => {
    const priced = arr.some((x) => x.price != null);
    return `<div><h3>${title}</h3>${priced ? "" : `<p class="fp-req" data-i18n="pricing.all_request">${esc(dict["pricing.all_request"]?.[0] || "Стоимость по запросу")}</p>`}<ul class="fp-list">${arr.map((x) => svc(x, priced)).join("")}</ul></div>`;
  };
  if (!dict["pricing.all_request"]) dict["pricing.all_request"] = ["Стоимость по запросу", "Narxi so‘rov bo‘yicha", "Price on request"];
  const reloc = s.show_relocation === false ? [] : d.services.filter((x) => x.category === "relocation");
  if (!dict["pricing.popular"]) dict["pricing.popular"] = ["Чаще выбирают", "Ko‘p tanlanadi", "Most chosen"];
  return `<section id="pricing" class="fp-pricing" aria-labelledby="h-pricing"><div class="container">
<h2 id="h-pricing">${T("pricing.title", "Тарифы на бухгалтерское сопровождение")}</h2><p class="fp-lede">${T("pricing.lede", "")}</p>
${d.plans.length ? `<div class="fp-plans">${d.plans.map(plan).join("")}</div>` : ""}
${extra.length || reloc.length ? `<div class="fp-extra">${extra.length ? list(extra, T("pricing.extra", "Дополнительные услуги")) : ""}${reloc.length ? list(reloc, T("pricing.reloc", "Регистрация бизнеса")) : ""}</div>` : ""}
</div></section>`;
}

function faqHtml(d: SiteData, slug: string, dict: Dict) {
  const s = d.themes.find((t) => t.slug === slug)?.settings ?? {};
  const list = d.faqs ?? [];
  if (s.show_faq === false || !list.length) return "";
  const items = list.map((f) => {
    dict[`db.faq.${f.id}.q`] = tri(f.question); dict[`db.faq.${f.id}.a`] = tri(f.answer);
    return `<details><summary data-i18n="db.faq.${f.id}.q">${esc(l3(f.question))}</summary><p data-i18n="db.faq.${f.id}.a">${esc(l3(f.answer))}</p></details>`;
  }).join("");
  if (!dict["faq.title"]) dict["faq.title"] = ["Частые вопросы", "Ko‘p beriladigan savollar", "FAQ"];
  return `<section id="faq" class="fp-faq" aria-labelledby="h-fpfaq"><div class="container"><h2 id="h-fpfaq" data-i18n="faq.title">${esc(dict["faq.title"][0])}</h2><div class="fp-qa">${items}</div></div></section>`;
}

const media = (p: string | null) => (p ? `${SUPABASE_URL}/storage/v1/object/public/media/${encodeURI(p)}` : "");

function casesHtml(d: SiteData, dict: Dict) {
  if (!d.cases.length) return "";
  const k = (key: string, v: L3) => { dict[key] = tri(v); return `data-i18n="${key}"`; };
  if (!dict["cases.task"]) { dict["cases.task"] = ["Задача", "Vazifa", "Task"]; dict["cases.solution"] = ["Решение", "Yechim", "Solution"]; dict["cases.result"] = ["Результат", "Natija", "Result"]; }
  const L = (key: string) => `<dt data-i18n="${key}">${esc(dict[key][0])}</dt>`;
  const svc = new Map(d.services.map((s) => [s.slug, s]));
  const cards = d.cases.map((c) => {
    const b = `db.case.${c.id}`, sv = c.service_slug ? svc.get(c.service_slug) : undefined;
    const row = (name: string, v: L3) => (l3(v) ? `${L(`cases.${name}`)}<dd ${k(`${b}.${name}`, v)}>${esc(l3(v))}</dd>` : "");
    return `<article class="fp-case">${c.image_path ? `<div class="fp-case-img"><img src="${media(c.image_path)}" alt="" loading="lazy" decoding="async"></div>` : ""}
<div class="fp-case-body">${sv || l3(c.client) ? `<p class="fp-case-meta">${sv ? `<span ${k(`${b}.svc`, sv.title)}>${esc(l3(sv.title))}</span>` : ""}${l3(c.client) ? `<span ${k(`${b}.client`, c.client)}>${esc(l3(c.client))}</span>` : ""}</p>` : ""}
<h3 ${k(`${b}.title`, c.title)}>${esc(l3(c.title))}</h3><dl>${row("task", c.task)}${row("solution", c.solution)}${row("result", c.result)}</dl></div></article>`;
  }).join("");
  return `<section id="cases" class="fp-cases" aria-labelledby="h-fpcases"><div class="container"><h2 id="h-fpcases" data-i18n="sec.cases">${esc(dict["sec.cases"]?.[0] || "Кейсы и проекты")}</h2><div class="fp-case-grid">${cards}</div></div></section>`;
}

function trustHtml(d: SiteData, dict: Dict) {
  if (!d.logos.length && !d.testimonials.length) return "";
  const k = (key: string, v: L3) => { dict[key] = tri(v); return `data-i18n="${key}"`; };
  const logos = d.logos.map((l) => { const img = `<img src="${media(l.logo_path)}" alt="${esc(l.name)}" loading="lazy" decoding="async">`; return `<li>${l.url ? `<a href="${esc(l.url)}" rel="noopener nofollow" target="_blank">${img}</a>` : img}</li>`; }).join("");
  const quotes = d.testimonials.map((t) => {
    const b = `db.tst.${t.id}`;
    const who = [l3(t.role), t.company].filter(Boolean).join(", ");
    if (l3(t.role)) dict[`${b}.who`] = tri(t.role).map((r) => [r, t.company].filter(Boolean).join(", ")) as [string, string, string];
    return `<figure class="fp-quote"><blockquote ${k(`${b}.q`, t.quote)}>${esc(l3(t.quote))}</blockquote><figcaption>${t.avatar_path ? `<img src="${media(t.avatar_path)}" alt="" width="44" height="44" loading="lazy">` : ""}<span><b>${esc(t.author)}</b>${who ? `<small${l3(t.role) ? ` data-i18n="${b}.who"` : ""}>${esc(who)}</small>` : ""}</span></figcaption></figure>`;
  }).join("");
  return `<section id="trust" class="fp-trust" aria-labelledby="h-fptrust"><div class="container"><h2 id="h-fptrust" data-i18n="sec.trust">${esc(dict["sec.trust"]?.[0] || "Нам доверяют")}</h2>${logos ? `<ul class="fp-logos">${logos}</ul>` : ""}${quotes ? `<div class="fp-quotes">${quotes}</div>` : ""}</div></section>`;
}

export async function renderTheme(d: SiteData, slug: string, opts: { preview?: boolean; origin: string; embed?: boolean }) {
  const html = await template(slug);
  // only this theme's per-line overrides travel to the browser
  const dict: Dict = Object.fromEntries(Object.entries(d.i18n).filter(([k]) => !k.startsWith("x.") || k.startsWith(`x.${slug}.`)));
  const c = d.contacts;

  const root = parse(html, { comment: true, blockTextElements: { script: true, style: true, noscript: true } });

  // SEO
  const title = l3(d.settings.seo?.title as L3 | string);
  const descr = l3(d.settings.seo?.description as L3 | string);
  if (title) { const t = root.querySelector("title"); if (t) t.set_content(esc(title)); }
  if (descr) { const m = root.querySelector('meta[name="description"]'); if (m) m.setAttribute("content", descr); }

  // DB translations override template text (ru server-side; uz/en switch on the client)
  root.querySelectorAll("[data-i18n]").forEach((el) => { const r = dict[el.getAttribute("data-i18n")!]; if (r && r[0] && !el.querySelector("*")) el.set_content(esc(r[0])); });

  ensureIds(root);
  // any other line of the theme: keyed by its original wording, overridable per theme from the admin
  walkTexts(root, slug, (el, it) => {
    el.setAttribute("data-i18n", it.key);
    const ov = dict[it.key];
    if (ov && (ov[0] || ov[1] || ov[2])) { dict[it.key] = [ov[0] || it.text, ov[1], ov[2]]; if (ov[0]) el.set_content(esc(ov[0])); }
    else delete dict[it.key];
  });

  // pricing: nav link + section before #contact
  const pricing = pricingHtml(d, slug, dict);
  if (pricing) {
    const contact = root.querySelector("#contact");
    if (contact) contact.insertAdjacentHTML("beforebegin", pricing);
    const hdr = root.querySelector("header[data-hdr]");
    const sol = hdr?.querySelector('[data-i18n="nav.solutions"]') as HTMLElement | null;
    if (sol) {
      const host = (sol.parentNode as HTMLElement)?.tagName === "LI" ? (sol.parentNode as HTMLElement) : sol;
      const clone = parse(host.toString()).firstChild as HTMLElement;
      const a = (clone.getAttribute?.("data-i18n") ? clone : clone.querySelector("[data-i18n]")) as HTMLElement;
      a.setAttribute("data-i18n", "nav.pricing"); a.setAttribute("href", "#pricing"); a.removeAttribute("aria-current"); a.set_content(esc(dict["nav.pricing"]?.[0] || "Тарифы"));
      host.insertAdjacentHTML("afterend", clone.toString());
    }
  }

  // FAQ: one shared list; replaces a theme's own FAQ block if it has one
  const faq = faqHtml(d, slug, dict);
  if (faq) {
    const own = root.querySelector("section#faq");
    if (own) own.replaceWith(parse(faq));
    else root.querySelector("#contact")?.insertAdjacentHTML("beforebegin", faq);
  }

  // cases and trust come from the admin; with nothing published the theme's placeholder block is dropped
  for (const [id, html] of [["cases", casesHtml(d, dict)], ["trust", trustHtml(d, dict)]] as const) {
    const own = root.querySelector(`section#${id}`);
    if (own) { if (html) own.replaceWith(parse(html)); else own.remove(); }
    else if (html) root.querySelector("#contact")?.insertAdjacentHTML("beforebegin", html);
  }

  const th = d.themes.find((t) => t.slug === slug);
  // per-theme section order and visibility
  applyLayout(root, (th?.settings as { layout?: Layout } | undefined)?.layout);
  // in-page links to blocks that are not on the page any more (hidden or empty) are dropped, with their list item
  root.querySelectorAll('a[href^="#"]').forEach((a) => {
    const id = a.getAttribute("href")!.slice(1);
    if (!id || id === "main" || id === "top" || root.querySelector(`[id="${id}"]`)) return;
    const li = a.parentNode as HTMLElement;
    if (li?.tagName === "LI" && li.querySelectorAll("a").length === 1) li.remove(); else a.remove();
  });

  // theme banner
  const bn = th?.settings?.banner;
  let bannerHtml = "";
  if (bn?.enabled && l3(bn.text)) {
    dict["db.banner"] = tri(bn.text);
    const link = /^(#[\w-]+|https:\/\/[^\s"]+)$/.test(bn.link ?? "") ? bn.link! : "#contact";
    bannerHtml = `<div class="fp-banner" role="region" aria-label="Объявление" data-v="${esc(l3(bn.text).length + slug)}"><div class="container"><a href="${esc(link)}" data-i18n="db.banner">${esc(l3(bn.text))}</a><button type="button" aria-label="Скрыть">✕</button></div></div>`;
  }

  // loader
  let loaderHtml = "";
  if (d.loader && d.settings.loader_mode !== "off" && !opts.embed) {
    const variant = th?.settings?.loader_variant ?? (DARK_THEMES.has(slug) ? "light" : "dark");
    const anim = (variant === "light" ? d.loader.light : d.loader.dark) ?? (await builtinLoader(d.loader.slug, variant)) ?? (await builtinLoader("silk", variant));
    loaderHtml = `<div id="fp-loader" data-theme="${variant}" role="status" aria-live="polite" aria-busy="true" aria-label="Загрузка страницы"><i aria-hidden="true"></i></div>` +
      `<script type="application/json" id="fp-loader-data">${safeJson({ mode: d.settings.loader_mode, anim })}</script><script src="/assets/loader.js"></script>`;
  }

  const svcNames = d.services.filter((x) => x.category !== "relocation").map((x) => l3(x.title)).concat(d.plans.map((p) => l3(p.name))).filter(Boolean);
  const data = { theme: slug, leadUrl: LEAD_URL, i18n: dict, services: svcNames };
  const headExtra = `<link rel="canonical" href="${esc(opts.origin)}/">${opts.preview ? '<meta name="robots" content="noindex, nofollow">' : ""}`;

  let out = root.toString()
    .replace("<!--FP:HEAD-->", headExtra)
    .replace("<!--FP:LOADER-->", loaderHtml + bannerHtml)
    .replace("<!--FP:DATA-->", `<script>window.FP_DATA=${safeJson(data)}</script>`);
  // shared contacts, edited once in the admin
  if (c.phone) out = out.replaceAll("tel:+998555005999", `tel:${phoneHref(c.phone)}`).replaceAll("+998 555 005 999", esc(c.phone));
  if (c.email) out = out.replaceAll("info@finpulse.uz", esc(c.email));
  const addr = l3(c.address);
  if (addr) out = out.replaceAll("Ташкент, ул. Ниёзбек йули, 2А", esc(addr));
  out = out.replaceAll("[Telegram]", tgLink(c.telegram)).replaceAll("[@username]", tgLink(c.telegram));
  // every executable inline/external script gets the per-request nonce
  out = out.replace(/<script(?![^>]*type="application\/(?:ld\+)?json")/g, '<script nonce="__NONCE__"');
  return out;
}
