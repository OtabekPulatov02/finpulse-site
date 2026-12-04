import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { STATUS, STATUSES, dt } from "@/lib/fmt";
export const metadata: Metadata = { title: "Заявки" };
const PER = 30;

export default async function Leads({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; p?: string }> }) {
  await requireStaff("leads");
  const sp = await searchParams;
  const status = STATUSES.includes(sp.status ?? "") ? sp.status! : "";
  const q = (sp.q ?? "").replace(/[,()%*\\]/g, " ").trim().slice(0, 60);
  const page = Math.max(1, Number(sp.p) || 1);
  const sb = await supabaseServer();
  let query = sb.from("leads").select("id, number, created_at, status, name, phone, email, company, service, theme", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * PER, page * PER - 1);
  if (status) query = query.eq("status", status);
  if (q) query = /^\d+$/.test(q) ? query.or(`number.eq.${q},phone.ilike.%${q}%`) : query.or(`name.ilike.%${q}%,phone.ilike.%${q}%,company.ilike.%${q}%,email.ilike.%${q}%`);
  const { data, count } = await query;
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER));
  const link = (o: Record<string, string | number>) => "?" + new URLSearchParams(Object.entries({ status, q, p: page, ...o }).filter(([, v]) => v !== "" && v !== 1).map(([k, v]) => [k, String(v)])).toString();
  return (
    <>
      <div className="row"><h1 style={{ fontSize: 28 }}>Заявки</h1><span className="muted">{count ?? 0}</span><div className="sp" style={{ marginLeft: "auto" }} /><a className="btn" href={`/admin/leads-export?${new URLSearchParams({ status, q })}`}>Скачать CSV</a></div>
      <form className="row" role="search">
        <input className="in" style={{ maxWidth: 320 }} name="q" defaultValue={q} placeholder="Имя, телефон, компания или номер" aria-label="Поиск по заявкам" />
        <select name="status" defaultValue={status} aria-label="Статус" style={{ maxWidth: 200 }}><option value="">Все статусы</option>{STATUSES.map((s) => <option key={s} value={s}>{STATUS[s]}</option>)}</select>
        <button className="btn" type="submit">Показать</button>
        {q || status ? <Link className="btn ghost" href="/admin/leads">Сбросить</Link> : null}
      </form>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead><tr><th>№</th><th>Клиент</th><th>Контакт</th><th>Услуга</th><th>Статус</th><th>Шаблон</th><th>Получена</th></tr></thead>
          <tbody>
            {data?.length ? data.map((l) => (
              <tr key={l.id}>
                <td className="num"><Link className="rowlink" href={`/admin/leads/${l.id}`}>{l.number}</Link></td>
                <td><Link className="rowlink" href={`/admin/leads/${l.id}`}>{l.name}</Link>{l.company ? <div className="small muted">{l.company}</div> : null}</td>
                <td>{l.phone || l.email}</td>
                <td>{l.service || <span className="muted">—</span>}</td>
                <td><span className={`badge ${l.status}`}>{STATUS[l.status]}</span></td>
                <td>{l.theme?.toUpperCase() || "—"}</td>
                <td className="num">{dt(l.created_at)}</td>
              </tr>
            )) : <tr><td colSpan={7} className="empty">{q || status ? "По этому фильтру заявок нет." : "Заявок пока нет. Форма на сайте и бот уже принимают их."}</td></tr>}
          </tbody>
        </table>
      </div>
      {pages > 1 ? <nav className="row" aria-label="Страницы">{page > 1 ? <Link className="btn sm" href={link({ p: page - 1 })}>Назад</Link> : null}<span className="small muted">Стр. {page} из {pages}</span>{page < pages ? <Link className="btn sm" href={link({ p: page + 1 })}>Дальше</Link> : null}</nav> : null}
    </>
  );
}
