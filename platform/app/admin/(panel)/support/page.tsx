import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { dt } from "@/lib/fmt";
export const metadata: Metadata = { title: "Поддержка" };
export default async function Support({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  await requireStaff("support");
  const { c } = await searchParams;
  const sb = await supabaseServer();
  const { data: users } = await sb.from("support_users").select("chat_id, username, first_name, locale, is_blocked, last_message_at").order("last_message_at", { ascending: false, nullsFirst: false }).limit(100);
  const chat = c && /^-?\d{1,20}$/.test(c) ? c : users?.[0]?.chat_id?.toString();
  const { data: msgs } = chat ? await sb.from("support_messages").select("id, direction, text, operator, created_at").eq("user_chat_id", chat).order("created_at").limit(200) : { data: [] };
  return (
    <>
      <div><h1 style={{ fontSize: 28 }}>Поддержка</h1><p className="lede">Переписка из Telegram-бота. Отвечать удобнее прямо в группе поддержки: ответ реплаем уходит клиенту.</p></div>
      <div className="grid" style={{ gridTemplateColumns: "minmax(0,320px) minmax(0,1fr)" }}>
        <section className="card" style={{ padding: 8 }}>
          {users?.length ? <ul>{users.map((u) => (
            <li key={u.chat_id}><a href={`?c=${u.chat_id}`} className="btn ghost" style={{ width: "100%", justifyContent: "space-between", fontWeight: String(u.chat_id) === chat ? 700 : 500 }}><span>{u.first_name || u.username || u.chat_id}{u.username ? <span className="small muted"> @{u.username}</span> : null}</span><span className="small muted">{dt(u.last_message_at)}</span></a></li>
          ))}</ul> : <p className="empty">Пока никто не писал боту.</p>}
        </section>
        <section className="card">
          {msgs?.length ? <ul className="timeline">{msgs.map((m) => (
            <li key={m.id} style={{ borderColor: m.direction === "out" ? "var(--accent)" : "var(--line)" }}><span className="small muted">{m.direction === "out" ? `Оператор${m.operator ? " " + m.operator : ""}` : "Клиент"} · {dt(m.created_at)}</span><span style={{ whiteSpace: "pre-wrap" }}>{m.text}</span></li>
          ))}</ul> : <p className="empty">Выберите диалог слева.</p>}
        </section>
      </div>
    </>
  );
}
