"use client";
import { useActionState, useState } from "react";
import { createStaff, resetStaffPassword } from "./actions";
import type { FormState } from "@/app/admin/actions";
import { Submit } from "@/components/Submit";
import { Msg } from "@/components/Msg";

const gen = () => { const a = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"; const r = crypto.getRandomValues(new Uint32Array(14)); let s = [...r].map((x) => a[x % a.length]).join(""); if (!/\d/.test(s)) s = s.slice(0, -1) + "7"; return s; };
function PwField() {
  const [v, setV] = useState("");
  return (
    <label className="f"><span>Временный пароль</span>
      <div className="row" style={{ flexWrap: "nowrap" }}><input className="in" name="password" value={v} onChange={(e) => setV(e.target.value)} required minLength={10} maxLength={128} autoComplete="off" spellCheck={false} /><button type="button" className="btn sm" onClick={() => setV(gen())}>Сгенерировать</button></div>
      <small>скопируйте и передайте сотруднику лично</small>
    </label>
  );
}
export function CreateStaff({ roles }: { roles: [string, string][] }) {
  const [s, act] = useActionState<FormState, FormData>(createStaff, null);
  return (
    <form action={act} className="form">
      <div className="grid g3">
        <label className="f"><span>Имя</span><input className="in" name="full_name" maxLength={120} /></label>
        <label className="f"><span>Логин</span><input className="in" name="login" required pattern="[a-z0-9][a-z0-9._\-]{2,31}" maxLength={32} autoComplete="off" /></label>
        <label className="f"><span>Роль</span><select name="role" defaultValue="leads_manager">{roles.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      </div>
      <PwField />
      <div className="actions"><Submit pendingText="Создаём…">Добавить сотрудника</Submit><Msg s={s} /></div>
    </form>
  );
}
export function ResetPw({ id }: { id: string }) {
  const [s, act] = useActionState<FormState, FormData>(resetStaffPassword, null);
  return <form action={act} className="form"><input type="hidden" name="id" value={id} /><PwField /><div className="actions"><Submit className="btn sm" pendingText="…">Сбросить пароль</Submit><Msg s={s} /></div></form>;
}
