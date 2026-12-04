"use client";
import { useActionState } from "react";
import { saveContacts } from "./actions";
import type { FormState } from "@/app/admin/actions";
import { L3Field } from "@/components/L3";
import { Submit } from "@/components/Submit";
import { TranslateAll } from "@/components/Translate";
import { Msg } from "@/components/Msg";
import type { L3 } from "@/lib/fmt";
type C = Record<string, string | null> & { address?: L3 | null; work_hours?: L3 | null };
export function ContactsForm({ c }: { c: C }) {
  const [s, act] = useActionState<FormState, FormData>(saveContacts, null);
  const F = (name: string, label: string, hint?: string, type = "text") => <label className="f"><span>{label}</span><input className="in" name={name} type={type} defaultValue={(c[name] as string) ?? ""} />{hint ? <small>{hint}</small> : null}</label>;
  return (
    <form action={act} className="form">
      <section className="card form"><h2>Связь</h2>
        <div className="grid g3">{F("phone", "Телефон", "+998 55 500 59 99", "tel")}{F("phone_alt", "Второй телефон", "", "tel")}{F("email", "E-mail", "", "email")}</div>
        <L3Field name="address" label="Адрес" value={c.address} max={200} />
        <L3Field name="work_hours" label="Часы работы" value={c.work_hours} max={120} />
      </section>
      <section className="card form"><h2>Мессенджеры и соцсети</h2>
        <div className="grid g3">{F("telegram", "Telegram", "логин без @; пусто = бот @finpulse_support_bot")}{F("instagram", "Instagram", "логин без @")}{F("whatsapp", "WhatsApp", "номер")}</div>
        <div className="grid g3">{F("facebook", "Facebook", "полная ссылка https://")}{F("linkedin", "LinkedIn", "полная ссылка https://")}{F("youtube", "YouTube", "полная ссылка https://")}</div>
        <div className="grid g2">{F("map_url", "Ссылка на карту", "https://")}{F("legal_name", "Юридическое название")}</div>
      </section>
      <div className="actions"><Submit>Сохранить контакты</Submit><TranslateAll /><Msg s={s} /></div>
    </form>
  );
}
