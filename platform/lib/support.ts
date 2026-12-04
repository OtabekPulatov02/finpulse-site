import "server-only";
import { supabaseServer } from "@/lib/supabase/server";

export type SUser = { chat_id: number; username: string | null; first_name: string | null; locale: string | null; is_blocked: boolean; last_message_at: string | null; last_text: string | null; last_dir: string | null; waiting: number };
export type SMsg = { id: number; direction: "in" | "out"; text: string | null; operator: string | null; created_at: string };

/** Dialog list with last message and how many client messages wait after the last reply. */
export async function supportUsers(): Promise<SUser[]> {
  const sb = await supabaseServer();
  const [{ data: users }, { data: recent }] = await Promise.all([
    sb.from("support_users").select("chat_id, username, first_name, locale, is_blocked, last_message_at").order("last_message_at", { ascending: false, nullsFirst: false }).limit(200),
    sb.from("support_messages").select("user_chat_id, direction, text, created_at").order("id", { ascending: false }).limit(1500),
  ]);
  const by = new Map<number, { last?: { direction: string; text: string | null }; waiting: number; done: boolean }>();
  for (const m of recent ?? []) {
    const e = by.get(m.user_chat_id) ?? { waiting: 0, done: false };
    if (!e.last) e.last = m;
    if (!e.done) { if (m.direction === "in") e.waiting++; else e.done = true; }
    by.set(m.user_chat_id, e);
  }
  return (users ?? []).map((u) => { const e = by.get(u.chat_id); return { ...u, last_text: e?.last?.text ?? null, last_dir: e?.last?.direction ?? null, waiting: e?.waiting ?? 0 }; });
}

export async function supportMessages(chat: number, after = 0): Promise<SMsg[]> {
  const sb = await supabaseServer();
  const { data } = await sb.from("support_messages").select("id, direction, text, operator, created_at").eq("user_chat_id", chat).gt("id", after).order("id").limit(500);
  return (data ?? []) as SMsg[];
}
