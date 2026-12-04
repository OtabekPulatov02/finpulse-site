"use client";
import { useActionState } from "react";
import { savePlan } from "./actions";
import type { FormState } from "@/app/admin/actions";
import { L3Field } from "@/components/L3";
import { Submit } from "@/components/Submit";
import { TranslateAll, TranslateOne } from "@/components/Translate";
import { Msg } from "@/components/Msg";
import type { L3 } from "@/lib/fmt";

export type PlanRow = { id?: string; name?: L3; price?: number | null; currency?: string; price_prefix?: L3; period?: L3; features?: L3[]; note?: L3; cta?: L3; is_visible?: boolean; is_highlighted?: boolean; sort?: number };
export function PlanForm({ p }: { p: PlanRow }) {
  const [s, act] = useActionState<FormState, FormData>(savePlan, null);
  const feat = (k: keyof L3) => (p.features ?? []).map((f) => (typeof f === "string" ? f : f?.[k] ?? "")).join("\n");
  return (
    <form action={act} className="form">
      {p.id ? <input type="hidden" name="id" value={p.id} /> : null}
      <L3Field name="name" label="Название" value={p.name} required max={80} />
      <div className="grid g4">
        <label className="f"><span>Цена</span><input className="in" name="price" inputMode="numeric" defaultValue={p.price ?? ""} placeholder="3 750 000" /><small>пусто = «по запросу»</small></label>
        <label className="f"><span>Валюта</span><select name="currency" defaultValue={p.currency ?? "UZS"}><option value="UZS">сум (UZS)</option><option value="USD">доллар (USD)</option></select></label>
        <label className="f"><span>Порядок</span><input className="in" name="sort" type="number" defaultValue={p.sort ?? 0} /></label>
        <div className="f"><span>Показ</span><label className="check"><input type="checkbox" name="is_visible" defaultChecked={p.is_visible ?? true} />На сайте</label><label className="check"><input type="checkbox" name="is_highlighted" defaultChecked={p.is_highlighted} />Выделить</label></div>
      </div>
      <L3Field name="price_prefix" label="Перед ценой" value={p.price_prefix} max={20} hint="например «от»" />
      <L3Field name="period" label="Период" value={p.period} max={40} hint="например «/ месяц»" />
      <fieldset className="f" data-l3 style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="l3-head"><span>Что входит, по строке на пункт</span><TranslateOne /></legend>
        <div className="grid g3" style={{ gap: 8 }}>
          {(["ru", "uz", "en"] as const).map((k) => <label key={k} className="f"><small>{k.toUpperCase()}</small><textarea name={`features.${k}`} data-lang={k} defaultValue={feat(k)} rows={6} /></label>)}
        </div>
      </fieldset>
      <L3Field name="note" label="Примечание под списком" value={p.note} area max={300} />
      <L3Field name="cta" label="Текст кнопки" value={p.cta} max={40} hint="пусто = «Выбрать тариф»" />
      <div className="actions"><Submit>{p.id ? "Сохранить тариф" : "Добавить тариф"}</Submit><TranslateAll /><Msg s={s} /></div>
    </form>
  );
}
