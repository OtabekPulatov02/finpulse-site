import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { money, l3 } from "@/lib/fmt";
import { PlanForm, type PlanRow } from "./PlanForm";
import { deletePlan } from "./actions";
import { Submit } from "@/components/Submit";
export const metadata: Metadata = { title: "Тарифы" };

export default async function Pricing() {
  await requireStaff("content");
  const sb = await supabaseServer();
  const { data } = await sb.from("pricing_plans").select("*").order("sort");
  return (
    <>
      <div><h1 style={{ fontSize: 28 }}>Тарифы</h1><p className="lede">Блок «Тарифы» одинаков во всех восьми шаблонах: меняете здесь, обновляется везде. Стиль подстраивается под активный шаблон.</p></div>
      {(data ?? []).map((p) => (
        <details className="sum" key={p.id}>
          <summary>{l3(p.name)} <span className="muted small">{p.price != null ? `${l3(p.price_prefix)} ${money(p.price)} ${p.currency === "UZS" ? "сум" : p.currency}` : "по запросу"}</span>{!p.is_visible ? <span className="badge">скрыт</span> : null}{p.is_highlighted ? <span className="badge new">выделен</span> : null}</summary>
          <div className="body">
            <PlanForm p={p as PlanRow} />
            <form action={deletePlan} style={{ marginTop: 12 }}><input type="hidden" name="id" value={p.id} /><Submit className="btn dng sm" pendingText="Удаляем…">Удалить тариф</Submit></form>
          </div>
        </details>
      ))}
      <details className="sum"><summary>+ Новый тариф</summary><div className="body"><PlanForm p={{ price_prefix: { ru: "от", uz: "", en: "from" }, period: { ru: "/ месяц", uz: "/ oy", en: "/ month" } }} /></div></details>
    </>
  );
}
