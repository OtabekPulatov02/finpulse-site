"use server";
import { requireStaff, callFn } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import type { SMsg } from "@/lib/support";

const ERR: Record<string, string> = { blocked: "Клиент заблокирован в админке. Разблокируйте, чтобы ответить.", user_blocked_bot: "Клиент остановил бота в Telegram, сообщение не доставить.", telegram: "Telegram не принял сообщение. Попробуйте ещё раз.", not_found: "Диалог не найден.", forbidden: "Нет прав отвечать в поддержке.", auth: "Сессия истекла, войдите заново." };

export async function sendSupport(chat: number, text: string): Promise<{ ok: true; message: SMsg } | { ok: false; error: string }> {
  await requireStaff("support");
  const t = String(text ?? "").trim().slice(0, 4000);
  if (!Number.isSafeInteger(chat) || chat <= 0 || !t) return { ok: false, error: "Напишите сообщение." };
  const r = await callFn("support-send", { chat_id: chat, text: t });
  return r.ok ? { ok: true, message: r.data.message as SMsg } : { ok: false, error: ERR[String(r.data.error)] ?? "Не отправилось." };
}

export async function setBlocked(chat: number, blocked: boolean) {
  await requireStaff("support");
  if (!Number.isSafeInteger(chat) || chat <= 0) return;
  const sb = await supabaseServer();
  await sb.from("support_users").update({ is_blocked: !!blocked }).eq("chat_id", chat);
}
