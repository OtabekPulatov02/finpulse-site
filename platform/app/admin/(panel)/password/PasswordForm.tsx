"use client";
import { useActionState } from "react";
import { changePassword, type FormState } from "@/app/admin/actions";
import { Submit } from "@/components/Submit";
import { Msg } from "@/components/Msg";
export function PasswordForm() {
  const [s, act] = useActionState<FormState, FormData>(changePassword, null);
  return (
    <form action={act} className="form" style={{ maxWidth: 420 }}>
      <label className="f"><span>Новый пароль</span><input className="in" name="password" type="password" required minLength={10} maxLength={128} autoComplete="new-password" /><small>от 10 символов, буквы и цифры</small></label>
      <label className="f"><span>Ещё раз</span><input className="in" name="password2" type="password" required minLength={10} maxLength={128} autoComplete="new-password" /></label>
      <div className="actions"><Submit pendingText="Меняем…">Сменить пароль</Submit><Msg s={s} /></div>
      {s?.ok ? <a className="btn" href="/admin">Перейти в панель</a> : null}
    </form>
  );
}
