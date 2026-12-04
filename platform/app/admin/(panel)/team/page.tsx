import type { Metadata } from "next";
import { Fragment } from "react";
import { requireStaff, adminUsers, ROLE_LABEL, type Role } from "@/lib/auth";
import { dt } from "@/lib/fmt";
import { CreateStaff, ResetPw } from "./Forms";
import { updateStaff, deleteStaff } from "./actions";
import { Submit } from "@/components/Submit";
export const metadata: Metadata = { title: "Команда и роли" };
type U = { id: string; full_name: string | null; login: string | null; role: Role; is_active: boolean; must_change_password: boolean; last_sign_in_at: string | null; email: string | null };
const RIGHTS: [Role, string][] = [
  ["owner", "Всё, включая администраторов и удаление сотрудников"],
  ["admin", "Всё, кроме владельца: команда, шаблон, бот, журнал"],
  ["content_manager", "Тарифы, услуги, вопросы, тексты, контакты, настройки шаблонов, загрузчики"],
  ["leads_manager", "Заявки: статусы, заметки, выгрузка"],
  ["support", "Заявки и переписка поддержки из Telegram"],
  ["viewer", "Только просмотр заявок и обзора"],
];

export default async function Team() {
  const me = await requireStaff("team");
  const r = await adminUsers({ action: "list" });
  const users = ((r.data.users as U[]) ?? []);
  const roles = Object.entries(ROLE_LABEL).filter(([k]) => k !== "owner") as [string, string][];
  return (
    <>
      <div><h1 style={{ fontSize: 28 }}>Команда и роли</h1><p className="lede">Вход только по логину и паролю. Новый сотрудник получает временный пароль и меняет его при первом входе. Сессия закрывается после 30 минут бездействия.</p></div>
      <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Сотрудник</th><th>Роль</th><th>Статус</th><th>Последний вход</th><th /></tr></thead>
        <tbody>{users.map((u) => {
          const locked = u.id === me.id || (u.role === "owner" && me.role !== "owner");
          return (
            <tr key={u.id}>
              <td><b>{u.full_name || u.login}</b><div className="small muted">{u.login || u.email}</div></td>
              <td>{locked ? ROLE_LABEL[u.role] : (
                <form action={updateStaff} className="row" style={{ flexWrap: "nowrap" }}><input type="hidden" name="id" value={u.id} />
                  <select name="role" defaultValue={u.role} aria-label="Роль">{Object.entries(ROLE_LABEL).filter(([k]) => me.role === "owner" ? true : k !== "owner" && k !== "admin").map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                  <Submit className="btn sm" pendingText="…">OK</Submit></form>)}</td>
              <td>{u.is_active ? <span className="badge won">активен</span> : <span className="badge">отключён</span>}{u.must_change_password ? <div className="small muted">ждёт смены пароля</div> : null}</td>
              <td className="num">{dt(u.last_sign_in_at)}</td>
              <td>{locked ? <span className="small muted">{u.id === me.id ? "это вы" : ""}</span> : (
                <details><summary className="btn sm">Действия</summary>
                  <div className="grid" style={{ gap: 12, padding: "12px 0", minWidth: 280 }}>
                    <form action={updateStaff}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="is_active" value={String(!u.is_active)} /><Submit className="btn sm" pendingText="…">{u.is_active ? "Отключить доступ" : "Вернуть доступ"}</Submit></form>
                    <ResetPw id={u.id} />
                    {me.role === "owner" ? <form action={deleteStaff}><input type="hidden" name="id" value={u.id} /><Submit className="btn sm dng" pendingText="…">Удалить навсегда</Submit></form> : null}
                  </div></details>)}</td>
            </tr>
          );
        })}</tbody></table></div>
      <section className="card"><h2>Добавить сотрудника</h2><CreateStaff roles={roles.filter(([k]) => me.role === "owner" || k !== "admin")} /></section>
      <section className="card"><h2>Что может каждая роль</h2><dl className="kv">{RIGHTS.map(([k, v]) => <Fragment key={k}><dt>{ROLE_LABEL[k]}</dt><dd>{v}</dd></Fragment>)}</dl></section>
    </>
  );
}
