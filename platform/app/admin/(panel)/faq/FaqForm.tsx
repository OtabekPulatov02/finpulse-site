"use client";
import { useActionState } from "react";
import { saveFaq } from "./actions";
import type { FormState } from "@/app/admin/actions";
import { L3Field } from "@/components/L3";
import { Submit } from "@/components/Submit";
import { TranslateAll } from "@/components/Translate";
import { Msg } from "@/components/Msg";
import type { L3 } from "@/lib/fmt";
export function FaqForm({ f }: { f: { id?: string; question?: L3; answer?: L3; is_visible?: boolean; sort?: number } }) {
  const [s, act] = useActionState<FormState, FormData>(saveFaq, null);
  return (
    <form action={act} className="form">
      {f.id ? <input type="hidden" name="id" value={f.id} /> : null}
      <L3Field name="question" label="Вопрос" value={f.question} required max={300} />
      <L3Field name="answer" label="Ответ" value={f.answer} area required max={2000} />
      <div className="row"><label className="f" style={{ width: 120 }}><span>Порядок</span><input className="in" type="number" name="sort" defaultValue={f.sort ?? 0} /></label><label className="check"><input type="checkbox" name="is_visible" defaultChecked={f.is_visible ?? true} />На сайте</label></div>
      <div className="actions"><Submit>{f.id ? "Сохранить" : "Добавить вопрос"}</Submit><TranslateAll /><Msg s={s} /></div>
    </form>
  );
}
