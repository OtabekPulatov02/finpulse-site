import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { sb, secret, tg, esc, leadText, leadKeyboard, notifyLead, STATUS_RU } from "./tg.ts";

// Telegram webhook: support bot for clients (DM) + lead/support group for the team.
// Auth: Telegram sends X-Telegram-Bot-Api-Secret-Token, compared in constant time.

type Upd = Record<string, any>;
const L = (v: any, lang: string) => (v && typeof v === "object" ? v[lang] ?? v.ru ?? "" : v ?? "");
const T: Record<string, Record<string, string>> = {
  pricing: { ru: "Тарифы", uz: "Tariflar", en: "Pricing" },
  services: { ru: "Услуги", uz: "Xizmatlar", en: "Services" },
  lead: { ru: "Оставить заявку", uz: "Ariza qoldirish", en: "Send a request" },
  human: { ru: "Написать специалисту", uz: "Mutaxassisga yozish", en: "Talk to a specialist" },
  contacts: { ru: "Контакты", uz: "Aloqa", en: "Contacts" },
  share: { ru: "Отправить номер", uz: "Raqamni yuborish", en: "Share my number" },
  askContact: { ru: "Нажмите кнопку ниже, чтобы отправить номер. Мы перезвоним.", uz: "Raqamingizni yuborish uchun quyidagi tugmani bosing. Qo‘ng‘iroq qilamiz.", en: "Tap the button below to share your number. We will call you back." },
  thanks: { ru: "Заявка №{n} принята. Специалист свяжется с вами.", uz: "№{n} ariza qabul qilindi. Mutaxassis bog‘lanadi.", en: "Request #{n} received. A specialist will contact you." },
  passed: { ru: "Передали специалисту, ответ придёт сюда.", uz: "Mutaxassisga yuborildi, javob shu yerga keladi.", en: "Passed to a specialist, the reply will come here." },
  offline: { ru: "Сейчас напишите нам по телефону {p} или на {e}.", uz: "Hozircha {p} yoki {e} orqali bog‘laning.", en: "Please reach us at {p} or {e}." },
  from: { ru: "от", uz: "dan", en: "from" },
};
const t = (k: string, lang: string, vars: Record<string, string> = {}) => Object.entries(vars).reduce((s, [a, b]) => s.replace(`{${a}}`, b), T[k][lang] ?? T[k].ru);
const langOf = (u: Upd) => { const c = String(u?.language_code ?? "ru").slice(0, 2); return ["ru", "uz", "en"].includes(c) ? c : "ru"; };

function menu(lang: string) {
  return { inline_keyboard: [[{ text: T.pricing[lang], callback_data: "m:pricing" }, { text: T.services[lang], callback_data: "m:services" }], [{ text: T.lead[lang], callback_data: "m:lead" }], [{ text: T.human[lang], callback_data: "m:human" }, { text: T.contacts[lang], callback_data: "m:contacts" }], [{ text: "O‘zbekcha", callback_data: "l:uz" }, { text: "Русский", callback_data: "l:ru" }, { text: "English", callback_data: "l:en" }]] };
}

async function settings() { return (await sb.from("bot_settings").select("*").eq("id", 1).single()).data!; }

async function upsertUser(from: Upd, chat: Upd, lang?: string) {
  const { data } = await sb.from("support_users").select("locale, is_blocked").eq("chat_id", chat.id).maybeSingle();
  const locale = lang ?? data?.locale ?? langOf(from);
  await sb.from("support_users").upsert({ chat_id: chat.id, username: from.username ?? null, first_name: from.first_name ?? null, locale, last_message_at: new Date().toISOString(), is_blocked: data?.is_blocked ?? false });
  return { locale, blocked: !!data?.is_blocked };
}

async function showPricing(chat: number, lang: string) {
  const { data } = await sb.from("pricing_plans").select("*").eq("is_visible", true).order("sort");
  const text = (data ?? []).map((p) => `<b>${esc(L(p.name, lang))}</b>\n${esc(L(p.price_prefix, lang))} ${Number(p.price).toLocaleString("ru-RU")} ${esc(L(p.period, lang))}\n${(p.features ?? []).map((f: any) => "— " + esc(L(f, lang))).join("\n")}`).join("\n\n");
  await tg("sendMessage", { chat_id: chat, text: text || "—", parse_mode: "HTML", reply_markup: { inline_keyboard: [[{ text: T.lead[lang], callback_data: "m:lead" }]] } });
}
async function showServices(chat: number, lang: string) {
  const { data } = await sb.from("services").select("title, summary, category").eq("is_visible", true).order("sort");
  const text = (data ?? []).map((s) => `<b>${esc(L(s.title, lang))}</b>${L(s.summary, lang) ? "\n" + esc(L(s.summary, lang)) : ""}`).join("\n\n");
  await tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML", reply_markup: { inline_keyboard: [[{ text: T.lead[lang], callback_data: "m:lead" }]] } });
}
async function showContacts(chat: number, lang: string) {
  const { data: c } = await sb.from("contacts").select("*").eq("id", 1).single();
  const lines = [c?.phone, c?.email, L(c?.address, lang), c?.telegram, c?.instagram].filter(Boolean).map(esc);
  await tg("sendMessage", { chat_id: chat, text: lines.join("\n"), parse_mode: "HTML" });
}

async function toSupport(msg: Upd, lang: string) {
  const s = await settings();
  if (!s.support_chat_id) {
    const { data: c } = await sb.from("contacts").select("phone, email").eq("id", 1).single();
    await tg("sendMessage", { chat_id: msg.chat.id, text: t("offline", lang, { p: c?.phone ?? "", e: c?.email ?? "" }) });
    return;
  }
  const who = `${esc(msg.from.first_name ?? "")}${msg.from.username ? " @" + esc(msg.from.username) : ""} · id ${msg.chat.id}`;
  const head = await tg("sendMessage", { chat_id: s.support_chat_id, text: `<b>Вопрос в поддержку</b>\n${who}\n\n${esc(msg.text ?? msg.caption ?? "[вложение]")}\n\n<i>Ответьте на это сообщение (Reply), и ответ уйдёт клиенту.</i>`, parse_mode: "HTML" });
  if (!msg.text) await tg("copyMessage", { chat_id: s.support_chat_id, from_chat_id: msg.chat.id, message_id: msg.message_id, reply_to_message_id: head?.result?.message_id });
  await sb.from("support_messages").insert({ user_chat_id: msg.chat.id, direction: "in", text: msg.text ?? msg.caption ?? null, group_message_id: head?.result?.message_id ?? null });
  const { count } = await sb.from("support_messages").select("id", { count: "exact", head: true }).eq("user_chat_id", msg.chat.id).eq("direction", "in").gte("created_at", new Date(Date.now() - 600_000).toISOString());
  if ((count ?? 0) <= 1) await tg("sendMessage", { chat_id: msg.chat.id, text: t("passed", lang) });
}

async function privateMessage(msg: Upd) {
  const { locale, blocked } = await upsertUser(msg.from, msg.chat);
  if (blocked) return;
  const text: string = msg.text ?? "";
  if (text.startsWith("/start") || text === "/menu") {
    const s = await settings();
    await tg("sendMessage", { chat_id: msg.chat.id, text: L(s.greeting, locale), reply_markup: menu(locale) });
    return;
  }
  if (msg.contact) {
    const c = msg.contact;
    const name = [c.first_name, c.last_name].filter(Boolean).join(" ") || msg.from.first_name || "Telegram";
    const { data: lead } = await sb.from("leads").insert({ name: name.slice(0, 120), phone: String(c.phone_number).slice(0, 40), service: "Telegram-бот", locale, page: "telegram", message: msg.from.username ? "@" + msg.from.username : null }).select("*").single();
    if (lead) { await notifyLead(lead); await tg("sendMessage", { chat_id: msg.chat.id, text: t("thanks", locale, { n: String(lead.number) }), reply_markup: { remove_keyboard: true } }); }
    return;
  }
  await toSupport(msg, locale);
}

async function groupMessage(msg: Upd) {
  const text: string = msg.text ?? "";
  const s = await settings();
  const m = text.match(/^\/bind(?:_(leads|support))?(?:@\w+)?\s+([A-F0-9]{8})$/i);
  if (m) {
    if (m[2].toUpperCase() !== s.bind_code) { await tg("sendMessage", { chat_id: msg.chat.id, text: "Неверный код." }); return; }
    const patch: Record<string, number> = {};
    if (!m[1] || m[1] === "leads") patch.leads_chat_id = msg.chat.id;
    if (!m[1] || m[1] === "support") patch.support_chat_id = msg.chat.id;
    await sb.from("bot_settings").update({ ...patch, bind_code: crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase() }).eq("id", 1);
    await tg("sendMessage", { chat_id: msg.chat.id, text: `Группа подключена: ${Object.keys(patch).map((k) => (k.startsWith("leads") ? "заявки" : "поддержка")).join(" и ")}. Код обновлён.` });
    return;
  }
  // operator reply to a support thread
  const replyTo = msg.reply_to_message?.message_id;
  if (replyTo && msg.chat.id === s.support_chat_id) {
    const { data: link } = await sb.from("support_messages").select("user_chat_id").eq("group_message_id", replyTo).order("id", { ascending: false }).limit(1).maybeSingle();
    if (!link) return;
    if (msg.text) await tg("sendMessage", { chat_id: link.user_chat_id, text: msg.text });
    else await tg("copyMessage", { chat_id: link.user_chat_id, from_chat_id: msg.chat.id, message_id: msg.message_id });
    const op = msg.from.username ? "@" + msg.from.username : msg.from.first_name;
    await sb.from("support_messages").insert({ user_chat_id: link.user_chat_id, direction: "out", text: msg.text ?? null, group_message_id: msg.message_id, operator: op });
    await tg("setMessageReaction", { chat_id: msg.chat.id, message_id: msg.message_id, reaction: [{ type: "emoji", emoji: "👍" }] });
  }
}

async function callback(q: Upd) {
  const data: string = q.data ?? "";
  const chatId = q.message?.chat?.id;
  if (data.startsWith("lead:")) {
    const [, id, status] = data.split(":");
    const s = await settings();
    if (chatId !== s.leads_chat_id || !STATUS_RU[status]) { await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Нет доступа" }); return; }
    const { data: lead } = await sb.from("leads").update({ status }).eq("id", id).select("*").single();
    if (lead) {
      await sb.from("lead_events").insert({ lead_id: id, kind: "telegram_status", payload: { status, by: q.from.username ?? q.from.first_name } });
      await tg("editMessageText", { chat_id: chatId, message_id: q.message.message_id, text: leadText(lead) + `\n\nИзменил: ${esc(q.from.username ? "@" + q.from.username : q.from.first_name)}`, parse_mode: "HTML", reply_markup: ["won", "lost", "spam"].includes(status) ? undefined : leadKeyboard(id) });
    }
    await tg("answerCallbackQuery", { callback_query_id: q.id, text: STATUS_RU[status] });
    return;
  }
  const { locale } = await upsertUser(q.from, q.message.chat, data.startsWith("l:") ? data.slice(2) : undefined);
  await tg("answerCallbackQuery", { callback_query_id: q.id });
  if (data.startsWith("l:")) { const s = await settings(); await tg("sendMessage", { chat_id: chatId, text: L(s.greeting, locale), reply_markup: menu(locale) }); return; }
  if (data === "m:pricing") return showPricing(chatId, locale);
  if (data === "m:services") return showServices(chatId, locale);
  if (data === "m:contacts") return showContacts(chatId, locale);
  if (data === "m:lead") return void tg("sendMessage", { chat_id: chatId, text: t("askContact", locale), reply_markup: { keyboard: [[{ text: T.share[locale], request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } });
  if (data === "m:human") return void tg("sendMessage", { chat_id: chatId, text: { ru: "Напишите вопрос одним сообщением — передадим специалисту.", uz: "Savolingizni bitta xabarda yozing — mutaxassisga yuboramiz.", en: "Type your question in one message — we will pass it to a specialist." }[locale as "ru"] });
}

function same(a: string, b: string) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const expected = await secret("telegram_webhook_secret");
  if (!expected || !same(req.headers.get("x-telegram-bot-api-secret-token") ?? "", expected)) return new Response("forbidden", { status: 403 });
  const u: Upd = await req.json().catch(() => ({}));
  try {
    if (u.message) {
      if (u.message.chat.type === "private") await privateMessage(u.message);
      else await groupMessage(u.message);
    } else if (u.callback_query) await callback(u.callback_query);
  } catch (e) { console.error(e); }
  return new Response("ok");
});
