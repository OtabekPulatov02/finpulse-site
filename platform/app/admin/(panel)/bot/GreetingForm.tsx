"use client";
import { useActionState } from "react";
import { saveGreeting } from "./actions";
import type { FormState } from "@/app/admin/actions";
import { L3Field } from "@/components/L3";
import { Submit } from "@/components/Submit";
import { TranslateAll } from "@/components/Translate";
import { Msg } from "@/components/Msg";
import type { L3 } from "@/lib/fmt";
export function GreetingForm({ g }: { g: L3 }) {
  const [s, act] = useActionState<FormState, FormData>(saveGreeting, null);
  return <form action={act} className="form"><L3Field name="greeting" label="Приветствие по /start" value={g} area max={800} /><div className="actions"><Submit>Сохранить</Submit><TranslateAll /><Msg s={s} /></div></form>;
}
