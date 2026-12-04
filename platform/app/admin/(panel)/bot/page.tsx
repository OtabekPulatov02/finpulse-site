import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { botAction } from "./actions";
import { GreetingForm } from "./GreetingForm";
import { Submit } from "@/components/Submit";
export const metadata: Metadata = { title: "Telegram-бот" };
export default async function Bot() {
  await requireStaff("bot");
  const sb = await supabaseServer();
  const { data: b } = await sb.from("bot_settings").select("leads_chat_id, support_chat_id, bind_code, greeting").eq("id", 1).maybeSingle();
  const Btn = ({ a, children, dng }: { a: string; children: React.ReactNode; dng?: boolean }) => <form action={botAction}><input type="hidden" name="a" value={a} /><Submit className={`btn sm${dng ? " dng" : ""}`} pendingText="…">{children}</Submit></form>;
  return (
    <>
      <div><h1 style={{ fontSize: 28 }}>Telegram-бот @finpulse_support_bot</h1><p className="lede">Бот присылает заявки в рабочую группу с кнопками статуса и пересылает вопросы клиентов в группу поддержки. Ответ оператора реплаем уходит клиенту.</p></div>
      <div className="grid g2">
        <section className="card">
          <h2>Группы</h2>
          <dl className="kv">
            <dt>Заявки</dt><dd>{b?.leads_chat_id ? <><span className="badge won">привязана</span> <span className="small muted">id {b.leads_chat_id}</span></> : <span className="badge new">не привязана</span>}</dd>
            <dt>Поддержка</dt><dd>{b?.support_chat_id ? <><span className="badge won">привязана</span> <span className="small muted">id {b.support_chat_id}</span></> : <span className="badge new">не привязана</span>}</dd>
            <dt>Код привязки</dt><dd><code style={{ fontSize: 18, fontWeight: 700 }}>{b?.bind_code ?? "—"}</code></dd>
          </dl>
          <ol className="small" style={{ listStyle: "decimal", paddingLeft: 18, marginTop: 16, display: "grid", gap: 6 }}>
            <li>Добавьте бота в группу Telegram.</li>
            <li>Отправьте в группе <code>/bind {b?.bind_code}</code>: заявки и поддержка пойдут туда.</li>
            <li>Раздельно: <code>/bind_leads {b?.bind_code}</code> и <code>/bind_support {b?.bind_code}</code> в разных группах.</li>
          </ol>
          <div className="actions" style={{ marginTop: 16 }}>
            <Btn a="rotate">Новый код</Btn>
            {b?.leads_chat_id ? <Btn a="unbind_leads" dng>Отвязать заявки</Btn> : null}
            {b?.support_chat_id ? <Btn a="unbind_support" dng>Отвязать поддержку</Btn> : null}
          </div>
        </section>
        <section className="card"><h2>Приветствие</h2><GreetingForm g={(b?.greeting ?? {}) as never} /></section>
      </div>
    </>
  );
}
