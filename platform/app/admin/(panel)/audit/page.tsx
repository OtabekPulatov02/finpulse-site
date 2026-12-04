import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { dt } from "@/lib/fmt";
export const metadata: Metadata = { title: "Журнал действий" };
const ACT: Record<string, string> = { insert: "Создание", update: "Изменение", delete: "Удаление", owner_setup: "Создан владелец", staff_create: "Добавлен сотрудник", staff_update: "Изменён сотрудник", staff_reset_password: "Сброшен пароль", staff_delete: "Удалён сотрудник" };
export default async function Audit() {
  await requireStaff("audit");
  const sb = await supabaseServer();
  const [{ data }, { data: people }] = await Promise.all([
    sb.from("audit_log").select("id, actor, action, entity, entity_id, created_at").order("created_at", { ascending: false }).limit(200),
    sb.from("profiles").select("id, full_name, login"),
  ]);
  const who = new Map((people ?? []).map((p) => [p.id, p.full_name || p.login]));
  return (
    <>
      <div><h1 style={{ fontSize: 28 }}>Журнал действий</h1><p className="lede">Последние 200 изменений: кто, что и когда менял.</p></div>
      <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Когда</th><th>Кто</th><th>Действие</th><th>Где</th></tr></thead>
        <tbody>{data?.length ? data.map((a) => <tr key={a.id}><td className="num">{dt(a.created_at)}</td><td>{a.actor ? who.get(a.actor) ?? "сотрудник" : "система"}</td><td>{ACT[a.action] ?? a.action}</td><td className="small">{a.entity}{a.entity_id ? <span className="muted"> · {String(a.entity_id).slice(0, 8)}</span> : null}</td></tr>) : <tr><td colSpan={4} className="empty">Записей пока нет.</td></tr>}</tbody></table></div>
    </>
  );
}
