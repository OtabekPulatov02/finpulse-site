import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { sb, secret, notifyLead } from "./tg.ts";

// Public lead intake. No JWT: the site is anonymous. Defences: origin allowlist, honeypot, min fill time,
// strict validation and length caps, per-IP rate limit (5 per 10 min), service-role insert only.
const ALLOWED = (Deno.env.get("ALLOWED_ORIGINS") ?? "https://finpulse-site-ruddy.vercel.app,https://finpulse.uz,https://www.finpulse.uz,http://localhost:3000").split(",").map((s) => s.trim());
const PREVIEW = /^https:\/\/finpulse-[a-z0-9-]+-otabek-pulatov-s-projects\.vercel\.app$/;

function headersFor(origin: string | null) {
  const ok = !!origin && (ALLOWED.includes(origin) || PREVIEW.test(origin) || /^https:\/\/finpulse-platform[a-z0-9-]*\.vercel\.app$/.test(origin));
  return { ok, h: { "Access-Control-Allow-Origin": ok ? origin! : ALLOWED[0], "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info", "Vary": "Origin" } };
}
const json = (b: unknown, s: number, h: Record<string, string>) => new Response(JSON.stringify(b), { status: s, headers: { ...h, "Content-Type": "application/json" } });
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "");

async function sha(s: string) {
  const salt = await secret("ip_salt");
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s + salt));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function limited(ipHash: string) {
  const bucket = "lead:" + ipHash; const now = Date.now();
  const { data } = await sb.from("rate_limits").select("hits, window_start").eq("bucket", bucket).maybeSingle();
  if (!data || now - new Date(data.window_start).getTime() > 600_000) { await sb.from("rate_limits").upsert({ bucket, hits: 1, window_start: new Date().toISOString() }); return false; }
  if (data.hits >= 5) return true;
  await sb.from("rate_limits").update({ hits: data.hits + 1 }).eq("bucket", bucket); return false;
}

Deno.serve(async (req) => {
  const { ok, h } = headersFor(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return json({ error: "method" }, 405, h);
  if (!ok) return json({ error: "origin" }, 403, h);
  if (Number(req.headers.get("content-length") ?? 0) > 16_000) return json({ error: "too_large" }, 413, h);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "json" }, 400, h); }
  if (clean(b.website, 200)) return json({ ok: true, number: 0 }, 200, h);
  const t = Number(b.t ?? 0); if (t && Date.now() - t < 2500) return json({ error: "too_fast" }, 429, h);
  const name = clean(b.name, 120), phone = clean(b.phone, 40), email = clean(b.email, 160);
  const fields: Record<string, string> = {};
  if (!name) fields.name = "required";
  if (!phone && !email) fields.phone = "required";
  if (phone && !/^(\+?[0-9 ()-]{7,20}|@[A-Za-z0-9_]{4,32})$/.test(phone)) fields.phone = "format";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) fields.email = "format";
  if (Object.keys(fields).length) return json({ error: "validation", fields }, 422, h);
  const ipHash = await sha((req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "0");
  if (await limited(ipHash)) return json({ error: "rate_limited" }, 429, h);
  const utm = typeof b.utm === "object" && b.utm ? Object.fromEntries(Object.entries(b.utm as Record<string, unknown>).slice(0, 8).map(([k, v]) => [clean(k, 40), clean(v, 200)])) : {};
  const row = { name, phone: phone || null, email: email || null, company: clean(b.company, 160) || null, service: clean(b.service, 120) || null, message: clean(b.message, 4000) || null, locale: clean(b.locale, 5) || null, theme: clean(b.theme, 20) || null, page: clean(b.page, 300) || null, utm, ip_hash: ipHash, user_agent: clean(req.headers.get("user-agent"), 300) };
  const { data, error } = await sb.from("leads").insert(row).select("*").single();
  if (error || !data) return json({ error: "db" }, 500, h);
  try { await notifyLead(data); } catch (_) { /* lead stays saved if Telegram is down */ }
  return json({ ok: true, number: data.number }, 200, h);
});
