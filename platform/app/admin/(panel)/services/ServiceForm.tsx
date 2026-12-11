"use client";
import { useActionState } from "react";
import { saveService } from "./actions";
import type { FormState } from "@/app/admin/actions";
import { L3Field } from "@/components/L3";
import { Submit } from "@/components/Submit";
import { TranslateAll } from "@/components/Translate";
import { Msg } from "@/components/Msg";
import type { L3 } from "@/lib/fmt";
import { IconPicker } from "@/components/IconPicker";

export type ServiceRow = { icon?: string | null; link?: string | null; id?: string; slug?: string; category?: string; title?: L3; summary?: L3; price?: number | null; price_prefix?: L3; price_unit?: L3; is_visible?: boolean; is_featured?: boolean; sort?: number };
export function ServiceForm({ s: v, category }: { s: ServiceRow; category?: string }) {
  const [s, act] = useActionState<FormState, FormData>(saveService, null);
  return (
    <form action={act} className="form">
      {v.id ? <input type="hidden" name="id" value={v.id} /> : null}
      <div className="grid g4">
        <label className="f"><span>Раздел</span><select name="category" defaultValue={v.category ?? category ?? "extra"}><option value="main">Услуги на главной</option><option value="extra">Доп. услуги с ценами</option><option value="relocation">Шаги «Бизнес в Узбекистане»</option></select></label>
        <label className="f"><span>Код</span><input className="in" name="slug" defaultValue={v.slug ?? ""} required pattern="[a-z0-9][a-z0-9\-]{1,48}" /><small>латиница, для ссылок</small></label>
        <label className="f"><span>Цена, сум</span><input className="in" name="price" inputMode="numeric" defaultValue={v.price ?? ""} /><small>пусто = «по запросу»</small></label>
        <label className="f"><span>Порядок</span><input className="in" name="sort" type="number" defaultValue={v.sort ?? 0} /></label>
      </div>
      <div className="grid g2">
        <div className="f"><span>Иконка</span><IconPicker name="icon" value={v.icon ?? ""} /></div>
        <label className="f"><span>Ссылка «Подробнее»</span><input className="in" name="link" defaultValue={v.link ?? ""} placeholder="/accounting или #relocation" /><small>пусто = карточка без ссылки</small></label>
      </div>
      <L3Field name="title" label="Название, коротко" value={v.title} required max={120} hint="2–4 слова" />
      <L3Field name="summary" label="Описание, одна строка" value={v.summary} area max={600} />
      <div className="grid g2">
        <L3Field name="price_prefix" label="Перед ценой" value={v.price_prefix} max={20} />
        <L3Field name="price_unit" label="После цены" value={v.price_unit} max={40} hint="например «за отчёт»" />
      </div>
      <div className="row"><label className="check"><input type="checkbox" name="is_visible" defaultChecked={v.is_visible ?? true} />Показывать на сайте</label><label className="check"><input type="checkbox" name="is_featured" defaultChecked={v.is_featured} />Важная</label></div>
      <div className="actions"><Submit>{v.id ? "Сохранить" : "Добавить услугу"}</Submit><TranslateAll /><Msg s={s} /></div>
    </form>
  );
}
