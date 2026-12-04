"use client";
import { useActionState } from "react";
import { login, type FormState } from "@/app/admin/actions";
import { Submit } from "@/components/Submit";
import { Msg } from "@/components/Msg";

export function LoginForm({ note }: { note?: string }) {
  const [s, act] = useActionState<FormState, FormData>(login, note ? { error: note } : null);
  return (
    <form action={act}>
      <h1>Вход в панель</h1>
      <label className="f"><span>Логин</span><input className="in" name="login" autoComplete="username" required autoFocus maxLength={120} /></label>
      <label className="f"><span>Пароль</span><input className="in" name="password" type="password" autoComplete="current-password" required maxLength={128} /></label>
      <Submit className="btn pri" pendingText="Входим…">Войти</Submit>
      <Msg s={s} />
    </form>
  );
}
