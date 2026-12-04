"use client";
import { useActionState } from "react";
import { saveLogo } from "./actions";
import type { FormState } from "@/app/admin/actions";
import { ImageField } from "@/components/ImageField";
import { Submit } from "@/components/Submit";
import { Msg } from "@/components/Msg";
export type LRow = { id?: string; name?: string; url?: string | null; consent_on_file?: boolean; is_published?: boolean; sort?: number; logo_url?: string };
export function LogoForm({ l }: { l: LRow }) {
  const [s, act] = useActionState<FormState, FormData>(saveLogo, null);
  return (
    <form action={act} className="form">
      {l.id ? <input type="hidden" name="id" value={l.id} /> : null}
      <div className="grid g3">
        <label className="f"><span>Компания</span><input className="in" name="name" defaultValue={l.name ?? ""} required maxLength={120} /><small>видна как подпись для незрячих</small></label>
        <label className="f"><span>Сайт клиента</span><input className="in" name="url" defaultValue={l.url ?? ""} placeholder="https://" /></label>
        <label className="f"><span>Порядок</span><input className="in" type="number" name="sort" defaultValue={l.sort ?? 0} /></label>
      </div>
      <ImageField name="logo" label="Логотип" url={l.logo_url} hint="лучше SVG или PNG с прозрачным фоном, до 2 МБ" />
      <div className="row">
        <label className="check"><input type="checkbox" name="consent_on_file" defaultChecked={l.consent_on_file} />Согласие клиента получено</label>
        <label className="check"><input type="checkbox" name="is_published" defaultChecked={l.is_published} />На сайте</label>
      </div>
      <div className="actions"><Submit>{l.id ? "Сохранить" : "Добавить клиента"}</Submit><Msg s={s} /></div>
    </form>
  );
}
