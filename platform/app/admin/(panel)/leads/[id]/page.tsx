import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff, can } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { STATUS, STATUSES, dt } from "@/lib/fmt";
import { setStatus, deleteLead } from "../actions";
import { NoteForm } from "./NoteForm";
import { Submit } from "@/components/Submit";

export default async function Lead({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireStaff("leads");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const sb = await supabaseServer();
  const [{ data: l }, { data: ev }] = await Promise.all([
    sb.from("leads").select("*").eq("id", id).single(),
    sb.from("lead_events").select("id, kind, payload, created_at, actor").eq("lead_id", id).order("created_at", { ascending: false }),
  ]);
  if (!l) notFound();
  const edit = can(me, "leadsEdit");
  const utm = l.utm && Object.keys(l.utm).length ? Object.entries(l.utm).map(([k, v]) => `${k}=${v}`).join(", ") : "";
  const tel = l.phone && !String(l.phone).startsWith("@") ? `tel:${String(l.phone).replace(/[^\d+]/g, "")}` : l.phone ? `https://t.me/${String(l.phone).slice(1)}` : "";
  return (
    <>
      <div className="row"><Link className="btn sm ghost" href="/admin/leads">← Все заявки</Link></div>
      <div className="row"><h1 style={{ fontSize: 28 }}>№{l.number} · {l.name}</h1><span className={`badge ${l.status}`}>{STATUS[l.status]}</span></div>
      <div className="grid g2">
        <section className="card">
          <h2>Данные заявки</h2>
          <dl className="kv">
            <dt>Телефон / Telegram</dt><dd>{l.phone ? <a href={tel}>{l.phone}</a> : "—"}</dd>
            <dt>E-mail</dt><dd>{l.email ? <a href={`mailto:${l.email}`}>{l.email}</a> : "—"}</dd>
            <dt>Компания</dt><dd>{l.company || "—"}</dd>
            <dt>Услуга</dt><dd>{l.service || "—"}</dd>
            <dt>Задача</dt><dd style={{ whiteSpace: "pre-wrap" }}>{l.message || "—"}</dd>
            <dt>Получена</dt><dd>{dt(l.created_at)}</dd>
            <dt>Источник</dt><dd>{l.theme ? `шаблон ${String(l.theme).toUpperCase()}` : "бот"}{l.page ? `, ${l.page}` : ""}{l.locale ? `, язык ${l.locale}` : ""}</dd>
            {utm ? <><dt>UTM</dt><dd>{utm}</dd></> : null}
          </dl>
        </section>
        <section className="card">
          <h2>Работа с заявкой</h2>
          {edit ? (
            <form action={setStatus} className="row" style={{ marginBottom: 20 }}>
              <input type="hidden" name="id" value={l.id} />
              <select name="status" defaultValue={l.status} aria-label="Статус" style={{ maxWidth: 220 }}>{STATUSES.map((s) => <option key={s} value={s}>{STATUS[s]}</option>)}</select>
              <Submit className="btn">Сменить статус</Submit>
            </form>
          ) : null}
          {edit ? <NoteForm id={l.id} /> : null}
          <h2 style={{ marginTop: 24 }}>История</h2>
          {ev?.length ? (
            <ul className="timeline">{ev.map((e) => (
              <li key={e.id}><span className="small muted">{dt(e.created_at)}</span>
                <span>{e.kind === "note" ? (e.payload as { text?: string })?.text : e.kind === "status" ? `Статус: ${STATUS[(e.payload as { to?: string })?.to ?? ""] ?? (e.payload as { to?: string })?.to}` : e.kind === "telegram" ? "Отправлена в Telegram" : e.kind}</span></li>
            ))}</ul>
          ) : <p className="muted">Пока без событий.</p>}
          {can(me, "site") ? (
            <form action={deleteLead} style={{ marginTop: 24 }}>
              <input type="hidden" name="id" value={l.id} />
              <Submit className="btn dng sm" pendingText="Удаляем…">Удалить заявку</Submit>
            </form>
          ) : null}
        </section>
      </div>
    </>
  );
}
