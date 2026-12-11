"use client";
import { useActionState, useState } from "react";
import { savePage } from "./actions";
import type { FormState } from "@/app/admin/actions";
import { L3Field } from "@/components/L3";
import { IconPicker } from "@/components/IconPicker";
import { Submit } from "@/components/Submit";
import { Msg } from "@/components/Msg";
import { TranslateAll } from "@/components/Translate";
import type { L3 } from "@/lib/fmt";

type Item = { icon?: string; title?: L3; text?: L3 };
export type PageRow = { title?: L3; lede?: L3; items?: Item[]; outro?: L3; body?: L3; updated?: string };
let uid = 0;

export function PageForm({ page, data }: { page: string; data: PageRow }) {
  const [s, act] = useActionState<FormState, FormData>(savePage, null);
  const [items, setItems] = useState(() => (data.items ?? []).map((it) => ({ ...it, _k: ++uid })));
  const move = (i: number, d: number) => setItems((a) => { const b = a.slice(); const j = i + d; if (j < 0 || j >= b.length) return a; [b[i], b[j]] = [b[j], b[i]]; return b; });
  return (
    <form action={act} className="form">
      <input type="hidden" name="page" value={page} /><input type="hidden" name="n" value={items.length} />
      <L3Field name="title" label="Заголовок" value={data.title} required max={80} />
      <L3Field name="lede" label="Подзаголовок, одна фраза" value={data.lede} area max={300} />
      {page === "privacy" ? <>
        <L3Field name="body" label="Текст политики" value={data.body} area max={5000} />
        <label className="f" style={{ maxWidth: 240 }}><span>Дата редакции</span><input className="in" type="date" name="updated" defaultValue={data.updated ?? ""} /></label>
      </> : <>
      <fieldset className="card form" style={{ boxShadow: "none" }}>
        <legend className="small" style={{ fontWeight: 600 }}>Карточки с иконками ({items.length})</legend>
        {items.map((it, i) => (
          <div key={it._k} className="rep">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <b className="small">Карточка {i + 1}</b>
              <div className="row" style={{ gap: 4 }}>
                <button type="button" className="btn sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Выше">↑</button>
                <button type="button" className="btn sm" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Ниже">↓</button>
                <button type="button" className="btn sm dng" onClick={() => setItems((a) => a.filter((x) => x._k !== it._k))}>Убрать</button>
              </div>
            </div>
            <IconPicker name={`items.${i}.icon`} value={it.icon ?? "spark"} />
            <L3Field name={`items.${i}.title`} label="Название, 2–3 слова" value={it.title} max={80} />
            <L3Field name={`items.${i}.text`} label="Текст, одна строка" value={it.text} max={200} />
          </div>
        ))}
        {items.length < 12 ? <button type="button" className="btn" onClick={() => setItems((a) => [...a, { icon: "spark", _k: ++uid }])}>+ Добавить карточку</button> : null}
      </fieldset>
      <L3Field name="outro" label="Финальная фраза (необязательно)" value={data.outro} max={200} />
      </>}
      <div className="actions"><Submit>Сохранить страницу</Submit><TranslateAll /><Msg s={s} /></div>
    </form>
  );
}
