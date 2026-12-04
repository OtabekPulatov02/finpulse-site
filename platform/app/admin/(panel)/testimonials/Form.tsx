"use client";
import { useActionState } from "react";
import { saveTestimonial } from "./actions";
import type { FormState } from "@/app/admin/actions";
import { L3Field } from "@/components/L3";
import { ImageField } from "@/components/ImageField";
import { Submit } from "@/components/Submit";
import { TranslateAll } from "@/components/Translate";
import { Msg } from "@/components/Msg";
import type { L3 } from "@/lib/fmt";
export type TRow = { id?: string; author?: string; company?: string | null; role?: L3; quote?: L3; consent_on_file?: boolean; is_published?: boolean; sort?: number; avatar_url?: string };
export function TestimonialForm({ t }: { t: TRow }) {
  const [s, act] = useActionState<FormState, FormData>(saveTestimonial, null);
  return (
    <form action={act} className="form">
      {t.id ? <input type="hidden" name="id" value={t.id} /> : null}
      <div className="grid g3">
        <label className="f"><span>Имя и фамилия</span><input className="in" name="author" defaultValue={t.author ?? ""} required maxLength={120} /></label>
        <label className="f"><span>Компания</span><input className="in" name="company" defaultValue={t.company ?? ""} maxLength={160} /></label>
        <label className="f"><span>Порядок</span><input className="in" type="number" name="sort" defaultValue={t.sort ?? 0} /></label>
      </div>
      <L3Field name="role" label="Должность" value={t.role} max={120} />
      <L3Field name="quote" label="Отзыв" value={t.quote} area required max={800} hint="2–3 предложения: какая была задача и что изменилось" />
      <ImageField name="avatar" label="Фото" url={t.avatar_url} round hint="квадратное фото, до 2 МБ; можно без фото" />
      <div className="row">
        <label className="check"><input type="checkbox" name="consent_on_file" defaultChecked={t.consent_on_file} />Согласие клиента получено</label>
        <label className="check"><input type="checkbox" name="is_published" defaultChecked={t.is_published} />На сайте</label>
      </div>
      <div className="actions"><Submit>{t.id ? "Сохранить отзыв" : "Добавить отзыв"}</Submit><TranslateAll /><Msg s={s} /></div>
    </form>
  );
}
