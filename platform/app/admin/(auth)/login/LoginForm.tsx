"use client";
import { useActionState } from "react";
import { login, type FormState } from "@/app/admin/actions";
import { Submit } from "@/components/Submit";
import { Msg } from "@/components/Msg";
import { IconUser, IconKey } from "@/components/SignIn";

export function LoginForm({ note }: { note?: string }) {
  const [s, act] = useActionState<FormState, FormData>(login, note ? { error: note } : null);
  return (
    <form action={act}>
      <h1>Вход в панель</h1>
      <p className="sub">Логин и пароль выдаёт администратор</p>
      <label className="fld"><span className="sr-only">Логин</span><IconUser /><input className="in" name="login" placeholder="Логин" autoComplete="username" autoCapitalize="none" spellCheck={false} required autoFocus maxLength={120} /></label>
      <label className="fld"><span className="sr-only">Пароль</span><IconKey /><input className="in" name="password" type="password" placeholder="Пароль" autoComplete="current-password" required maxLength={128} /></label>
      <Submit className="btn pri" pendingText="Входим…">Войти</Submit>
      <Msg s={s} />
    </form>
  );
}
