import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { money, l3 } from "@/lib/fmt";
import { ServiceForm, type ServiceRow } from "./ServiceForm";
import { deleteService } from "./actions";
import { Submit } from "@/components/Submit";
export const metadata: Metadata = { title: "Услуги и цены" };
const CAT: Record<string, [string, string]> = {
  main: ["Услуги на главной", "Карточки «Что мы делаем» во всех шаблонах, в форме заявки и в подвале. Коротко: 2–4 слова и одна строка."],
  relocation: ["Бизнес в Узбекистане", "Шаги блока «Бизнес в Узбекистане под ключ»: короткое название и 2–3 слова."],
  extra: ["Дополнительные услуги с ценами", "Список с ценами на странице «Бухгалтерия», под тарифами."],
};

export default async function Services() {
  await requireStaff("content");
  const sb = await supabaseServer();
  const { data } = await sb.from("services").select("*").order("sort");
  return (
    <>
      <div><h1 style={{ fontSize: 28 }}>Услуги и цены</h1><p className="lede">Одни услуги на все шаблоны. Цена пустая, значит на сайте «по запросу».</p></div>
      {Object.entries(CAT).map(([cat, [title, note]]) => {
        const list = (data ?? []).filter((s) => s.category === cat);
        return (
          <section key={cat} className="grid" style={{ gap: 10 }}>
            <div><h2 style={{ fontSize: 19 }}>{title}</h2><p className="small muted">{note}</p></div>
            {list.map((s) => (
              <details className="sum" key={s.id}>
                <summary>{l3(s.title)} <span className="small muted">{s.price != null ? `${l3(s.price_prefix)} ${money(s.price)} сум` : "по запросу"}</span>{!s.is_visible ? <span className="badge">скрыта</span> : null}</summary>
                <div className="body">
                  <ServiceForm s={s as ServiceRow} />
                  <form action={deleteService} style={{ marginTop: 12 }}><input type="hidden" name="id" value={s.id} /><Submit className="btn dng sm" pendingText="Удаляем…">Удалить услугу</Submit></form>
                </div>
              </details>
            ))}
            <details className="sum"><summary>+ Добавить в «{title}»</summary><div className="body"><ServiceForm s={{ price_prefix: { ru: "от", uz: "", en: "from" } }} category={cat} /></div></details>
          </section>
        );
      })}
    </>
  );
}
