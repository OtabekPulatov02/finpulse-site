import { createClient } from "npm:@supabase/supabase-js@2";

export const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

const cache: Record<string, string> = {};
export async function secret(name: string): Promise<string> {
  if (cache[name]) return cache[name];
  const env = Deno.env.get(name.toUpperCase());
  if (env) return (cache[name] = env);
  const { data } = await sb.rpc("app_secret", { secret_name: name });
  return (cache[name] = (data as string) ?? "");
}

export async function tg(method: string, body: Record<string, unknown>) {
  const token = await secret("telegram_bot_token");
  if (!token) return null;
  const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return await r.json().catch(() => null);
}

export const esc = (s: unknown) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));

export const STATUS_RU: Record<string, string> = { new: "Новая", in_progress: "В работе", waiting: "Ждём клиента", won: "Закрыта успешно", lost: "Отказ", spam: "Спам" };

export function leadText(l: Record<string, unknown>) {
  return [
    `<b>Заявка №${l.number}</b> · ${STATUS_RU[String(l.status ?? "new")]}`,
    `Имя: ${esc(l.name)}`,
    l.phone ? `Телефон: ${esc(l.phone)}` : "",
    l.email ? `E-mail: ${esc(l.email)}` : "",
    l.company ? `Компания: ${esc(l.company)}` : "",
    l.service ? `Услуга: ${esc(l.service)}` : "",
    l.message ? `\n${esc(l.message)}` : "",
    `\nИсточник: ${esc(l.page ?? l.theme ?? "сайт")}${l.locale ? ", " + esc(l.locale) : ""}`,
  ].filter(Boolean).join("\n");
}

export function leadKeyboard(id: string) {
  return { inline_keyboard: [[
    { text: "В работу", callback_data: `lead:${id}:in_progress` },
    { text: "Закрыть", callback_data: `lead:${id}:won` },
    { text: "Отказ", callback_data: `lead:${id}:lost` },
    { text: "Спам", callback_data: `lead:${id}:spam` },
  ]] };
}

export async function notifyLead(lead: Record<string, unknown>) {
  const { data: s } = await sb.from("bot_settings").select("leads_chat_id").eq("id", 1).single();
  if (!s?.leads_chat_id) return null;
  const out = await tg("sendMessage", { chat_id: s.leads_chat_id, text: leadText(lead), parse_mode: "HTML", disable_web_page_preview: true, reply_markup: leadKeyboard(String(lead.id)) });
  const mid = out?.result?.message_id ?? null;
  if (mid) {
    await sb.from("leads").update({ telegram_message_id: mid }).eq("id", lead.id);
    await sb.from("lead_events").insert({ lead_id: lead.id, kind: "telegram", payload: { message_id: mid } });
  }
  return mid;
}
