import Link from "next/link";
import { requireStaff, can, ROLE_LABEL } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { STATUS, dt } from "@/lib/fmt";
import { themeUi } from "@/lib/theme-ui";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const me = await requireStaff();
  const { r } = await searchParams;
  const sb = await supabaseServer();
  const showLeads = can(me, "leads");
  const since = new Date(Date.now() - 30 * 86400_000).toISOString();
  const [{ data: st }, leads, recent, bot] = await Promise.all([
    sb.from("site_settings").select("active_theme, loader_mode, active_loader").eq("id", 1).single(),
    showLeads ? sb.from("leads").select("status, created_at").gte("created_at", since) : Promise.resolve({ data: [] as { status: string; created_at: string }[] }),
    showLeads ? sb.from("leads").select("id, number, name, service, status, created_at").order("created_at", { ascending: false }).limit(6) : Promise.resolve({ data: [] as never[] }),
    can(me, "bot") ? sb.from("bot_settings").select("leads_chat_id, support_chat_id").eq("id", 1).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const all = leads.data ?? [];
  const today = all.filter((l) => Date.now() - new Date(l.created_at).getTime() < 86400_000).length;
  const open = all.filter((l) => l.status === "new" || l.status === "in_progress" || l.status === "waiting").length;
  const won = all.filter((l) => l.status === "won").length;
  const t = themeUi(st?.active_theme ?? "a");
  return (
    <>
      <div><h1 style={{ fontSize: 28 }}>Здравствуйте, {me.full_name || me.login}</h1><p className="lede">{ROLE_LABEL[me.role]}. {r === "forbidden" ? "Этот раздел недоступен для вашей роли." : "Сводка за последние 30 дней."}</p></div>
      {showLeads ? (
        <div className="grid g4">
          <div className="card stat"><b>{all.length}</b><span>заявок за 30 дней</span></div>
          <div className="card stat"><b>{today}</b><span>за последние сутки</span></div>
          <div className="card stat"><b>{open}</b><span>ждут ответа или в работе</span></div>
          <div className="card stat"><b>{won}</b><span>закрыты успешно</span></div>
        </div>
      ) : null}
      <div className="grid g2">
        {showLeads ? (
          <section className="card">
            <h2>Последние заявки</h2>
            {recent.data?.length ? (
              <ul className="timeline">{recent.data.map((l) => (
                <li key={l.id}><Link href={`/admin/leads/${l.id}`}><b>№{l.number} {l.name}</b></Link><span className="small muted">{l.service || "услуга не указана"} · {dt(l.created_at)} · <span className={`badge ${l.status}`}>{STATUS[l.status]}</span></span></li>
              ))}</ul>
            ) : <p className="empty">Заявок пока нет. Как только клиент оставит заявку на сайте, она появится здесь и в Telegram.</p>}
          </section>
        ) : null}
        <section className="card">
          <h2>Сайт сейчас</h2>
          <dl className="kv">
            <dt>Шаблон</dt><dd><b>{(st?.active_theme ?? "a").toUpperCase()} · {t.name}</b> <span className="muted">({t.note})</span></dd>
            <dt>Загрузчик</dt><dd>{st?.loader_mode === "off" ? "выключен" : `${st?.active_loader}, ${st?.loader_mode === "short" ? "короткий" : "полный проигрыш"}`}</dd>
            {bot.data !== null ? <><dt>Telegram</dt><dd>{bot.data?.leads_chat_id ? "заявки приходят в группу" : "группа для заявок не привязана"}{bot.data?.support_chat_id ? ", поддержка подключена" : ""}</dd></> : null}
          </dl>
          <div className="actions" style={{ marginTop: 16 }}>
            {can(me, "content") ? <Link className="btn" href="/admin/themes">Сменить шаблон</Link> : null}
            <a className="btn ghost" href="/" target="_blank" rel="noopener">Открыть сайт</a>
          </div>
        </section>
      </div>
    </>
  );
}
