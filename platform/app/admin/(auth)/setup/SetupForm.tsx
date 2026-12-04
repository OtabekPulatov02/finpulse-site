"use client";
import { useActionState } from "react";
import { ownerSetup, type FormState } from "@/app/admin/actions";
import { Submit } from "@/components/Submit";
import { Msg } from "@/components/Msg";

export function SetupForm() {
  const [s, act] = useActionState<FormState, FormData>(ownerSetup, null);
  return (
    <form action={act}>
      <h1>Владелец платформы</h1>
      <p className="muted">Одноразовый шаг. Код установки вы получили от разработчика.</p>
      <label className="f"><span>Код установки</span><input className="in" name="code" required autoComplete="one-time-code" placeholder="XXXXXXXX-XXXXXXXX" maxLength={40} /></label>
      <label className="f"><span>Ваше имя</span><input className="in" name="full_name" autoComplete="name" maxLength={120} /></label>
      <label className="f"><span>Логин</span><input className="in" name="login" required autoComplete="username" pattern="[a-z0-9][a-z0-9._\-]{2,31}" maxLength={32} /><small>латиница, цифры, точка, дефис; 3–32 символа</small></label>
      <label className="f"><span>Пароль</span><input className="in" name="password" type="password" required minLength={10} autoComplete="new-password" maxLength={128} /><small>от 10 символов, буквы и цифры</small></label>
      <label className="f"><span>Пароль ещё раз</span><input className="in" name="password2" type="password" required minLength={10} autoComplete="new-password" maxLength={128} /></label>
      <Submit pendingText="Создаём…">Создать и войти</Submit>
      <Msg s={s} />
    </form>
  );
}
