"use client";
import { useActionState } from "react";
import { addNote } from "../actions";
import type { FormState } from "@/app/admin/actions";
import { Submit } from "@/components/Submit";
import { Msg } from "@/components/Msg";
export function NoteForm({ id }: { id: string }) {
  const [s, act] = useActionState<FormState, FormData>(addNote, null);
  return (
    <form action={act} className="form">
      <input type="hidden" name="id" value={id} />
      <label className="f"><span>Заметка</span><textarea name="text" maxLength={2000} placeholder="Позвонили, договорились о встрече в четверг" /></label>
      <div className="actions"><Submit>Добавить заметку</Submit><Msg s={s} /></div>
    </form>
  );
}
