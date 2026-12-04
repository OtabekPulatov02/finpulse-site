"use client";
import { useActionState } from "react";
import { saveSeo } from "./actions";
import type { FormState } from "@/app/admin/actions";
import { L3Field } from "@/components/L3";
import { Submit } from "@/components/Submit";
import { TranslateAll } from "@/components/Translate";
import { Msg } from "@/components/Msg";
import type { L3 } from "@/lib/fmt";
export function SeoForm({ seo }: { seo: { title?: L3; description?: L3 } }) {
  const [s, act] = useActionState<FormState, FormData>(saveSeo, null);
  return (
    <form action={act} className="form">
      <L3Field name="title" label="Заголовок страницы для поиска" value={seo.title} max={70} hint="до 60 символов: виден во вкладке и в выдаче" />
      <L3Field name="description" label="Описание для поиска" value={seo.description} area max={170} hint="до 160 символов" />
      <div className="actions"><Submit>Сохранить</Submit><TranslateAll /><Msg s={s} /></div>
    </form>
  );
}
