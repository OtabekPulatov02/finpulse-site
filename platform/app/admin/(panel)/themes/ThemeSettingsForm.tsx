"use client";
import { useActionState } from "react";
import { saveThemeSettings } from "./actions";
import type { FormState } from "@/app/admin/actions";
import { L3Field } from "@/components/L3";
import { Submit } from "@/components/Submit";
import { TranslateAll } from "@/components/Translate";
import { Msg } from "@/components/Msg";
import type { L3 } from "@/lib/fmt";
type S = { banner?: { enabled?: boolean; text?: L3; link?: string }; show_pricing?: boolean; show_relocation?: boolean; show_faq?: boolean; loader_variant?: string };
export function ThemeSettingsForm({ slug, s }: { slug: string; s: S }) {
  const [st, act] = useActionState<FormState, FormData>(saveThemeSettings, null);
  return (
    <form action={act} className="form">
      <input type="hidden" name="slug" value={slug} />
      <div className="row">
        <label className="check"><input type="checkbox" name="show_pricing" defaultChecked={s.show_pricing !== false} />Блок «Тарифы»</label>
        <label className="check"><input type="checkbox" name="show_relocation" defaultChecked={s.show_relocation !== false} />Цены на регистрацию бизнеса</label>
        <label className="check"><input type="checkbox" name="show_faq" defaultChecked={s.show_faq !== false} />Частые вопросы</label>
      </div>
      <label className="f" style={{ maxWidth: 320 }}><span>Вариант загрузчика</span><select name="loader_variant" defaultValue={s.loader_variant ?? "auto"}><option value="auto">Авто по фону шаблона</option><option value="dark">Для светлого фона</option><option value="light">Для тёмного фона</option></select></label>
      <fieldset className="card form" style={{ boxShadow: "none" }}>
        <legend className="small" style={{ fontWeight: 600 }}>Баннер над шапкой, только в этом шаблоне</legend>
        <label className="check"><input type="checkbox" name="banner_enabled" defaultChecked={!!s.banner?.enabled} />Показывать баннер</label>
        <L3Field name="banner_text" label="Текст" value={s.banner?.text} max={160} hint="коротко: акция, новость, срок" />
        <label className="f"><span>Ссылка</span><input className="in" name="banner_link" defaultValue={s.banner?.link ?? "#pricing"} /><small>#pricing, #contact или https://…</small></label>
      </fieldset>
      <div className="actions"><Submit>Сохранить настройки</Submit><TranslateAll /><Msg s={st} /></div>
    </form>
  );
}
