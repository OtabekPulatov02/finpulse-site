// Staff reply to a Telegram support user from the admin chat. Caller must be owner, admin or support.
import { sb, tg, esc } from "./tg.ts";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const tok = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: u } = await sb.auth.getUser(tok);
  if (!u.user) return json({ error: "auth" }, 401);
  const { data: me } = await sb.from("profiles").select("id, role, is_active, full_name, login").eq("id", u.user.id).single();
  if (!me?.is_active || !["owner", "admin", "support"].includes(me.role)) return json({ error: "forbidden" }, 403);

  let b: { chat_id?: unknown; text?: unknown };
  try { b = await req.json(); } catch { return json({ error: "json" }, 400); }
  const chatId = Number(b.chat_id), text = typeof b.text === "string" ? b.text.trim().slice(0, 4000) : "";
  if (!Number.isSafeInteger(chatId) || chatId <= 0 || !text) return json({ error: "input" }, 422);

  const { data: user } = await sb.from("support_users").select("chat_id, first_name, username, is_blocked").eq("chat_id", chatId).maybeSingle();
  if (!user) return json({ error: "not_found" }, 404);
  if (user.is_blocked) return json({ error: "blocked" }, 409);

  const sent = await tg("sendMessage", { chat_id: chatId, text });
  if (!sent?.ok) return json({ error: sent?.error_code === 403 ? "user_blocked_bot" : "telegram" }, 502);

  const op = me.full_name || me.login || "оператор";
  // mirror into the support group, so the team sees the whole thread; a reply to this copy still reaches the client
  let groupId: number | null = null;
  const { data: s } = await sb.from("bot_settings").select("support_chat_id").eq("id", 1).single();
  if (s?.support_chat_id) {
    const who = user.first_name || (user.username ? "@" + user.username : String(chatId));
    const m = await tg("sendMessage", { chat_id: s.support_chat_id, parse_mode: "HTML", text: `↩️ <b>${esc(op)}</b> ответил(а) из админки → ${esc(who)}\n\n${esc(text)}` });
    groupId = m?.result?.message_id ?? null;
  }
  const { data: row } = await sb.from("support_messages").insert({ user_chat_id: chatId, direction: "out", text, operator: op, group_message_id: groupId }).select("id, direction, text, operator, created_at").single();
  await sb.from("support_users").update({ last_message_at: new Date().toISOString() }).eq("chat_id", chatId);
  return json({ ok: true, message: row });
});
