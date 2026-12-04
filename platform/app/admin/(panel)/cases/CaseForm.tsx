"use client";
import { useActionState } from "react";
import { saveCase } from "./actions";
import type { FormState } from "@/app/admin/actions";
import { L3Field } from "@/components/L3";
import { ImageField } from "@/components/ImageField";
import { Submit } from "@/components/Submit";
import { TranslateAll } from "@/components/Translate";
import { Msg } from "@/components/Msg";
import type { L3 } from "@/lib/fmt";
export type CaseRow = { id?: string; title?: L3; client?: L3; task?: L3; solution?: L3; result?: L3; service_slug?: string | null; is_published?: boolean; sort?: number; image_url?: string };
export function CaseForm({ c, services }: { c: CaseRow; services: [string, string][] }) {
  const [s, act] = useActionState<FormState, FormData>(saveCase, null);
  return (
    <form action={act} className="form">
      {c.id ? <input type="hidden" name="id" value={c.id} /> : null}
      <L3Field name="title" label="Заголовок" value={c.title} required max={160} hint="коротко о результате: «Отчёты из 1С за 5 минут вместо 2 дней»" />
      <div className="grid g3">
        <label className="f"><span>Направление</span><select name="service_slug" defaultValue={c.service_slug ?? ""}><option value="">не указано</option>{services.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="f"><span>Порядок</span><input className="in" type="number" name="sort" defaultValue={c.sort ?? 0} /></label>
        <div className="f"><span>Показ</span><label className="check"><input type="checkbox" name="is_published" defaultChecked={c.is_published ?? false} />На сайте</label></div>
      </div>
      <L3Field name="client" label="Клиент и отрасль" value={c.client} max={160} hint="или «Ритейл, 40 магазинов», если имя нельзя называть" />
      <L3Field name="task" label="Задача" value={c.task} area max={600} />
      <L3Field name="solution" label="Решение" value={c.solution} area max={600} />
      <L3Field name="result" label="Результат в цифрах" value={c.result} area max={400} />
      <ImageField name="image" label="Скриншот или фото" url={c.image_url} />
      <div className="actions"><Submit>{c.id ? "Сохранить кейс" : "Добавить кейс"}</Submit><TranslateAll /><Msg s={s} /></div>
    </form>
  );
}
