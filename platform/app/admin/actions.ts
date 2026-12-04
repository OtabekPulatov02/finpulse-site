"use server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { supabaseServer } from "@/lib/supabase/server";
import { STAFF_DOMAIN, SUPABASE_URL, SUPABASE_ANON } from "@/lib/env";
import { passwordProblem } from "@/lib/auth";

export type FormState = { ok?: boolean; error?: string; message?: string } | null;
const s = (v: FormDataEntryValue | null, n = 200) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const toEmail = (login: string) => (login.includes("@") ? login.toLowerCase() : `${login.toLowerCase()}@${STAFF_DOMAIN}`);
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const user = s(fd.get("login"), 120), password = typeof fd.get("password") === "string" ? (fd.get("password") as string) : "";
  if (!user || !password) return { error: "Введите логин и пароль." };
  const sb = await supabaseServer();
  const { data, error } = await sb.auth.signInWithPassword({ email: toEmail(user), password });
  if (error || !data.user) {
    await pause(600);
    if (error?.status === 429) return { error: "Слишком много попыток. Подождите пару минут." };
    return { error: user.includes("@") && !user.toLowerCase().endsWith("@" + STAFF_DOMAIN) ? "Входите по логину, не по e-mail." : "Неверный логин или пароль." };
  }
  const { data: p } = await sb.from("profiles").select("is_active, must_change_password").eq("id", data.user.id).single();
  if (!p?.is_active) { await sb.auth.signOut(); return { error: "Доступ не выдан. Обратитесь к администратору." }; }
  (await cookies()).set("fp_idle", String(Date.now()), { httpOnly: true, secure: true, sameSite: "lax", path: "/admin" });
  await sb.rpc("touch_last_seen");
  redirect(p.must_change_password ? "/admin/password?r=first" : "/admin");
}

export async function logout() {
  const sb = await supabaseServer();
  await sb.auth.signOut();
  (await cookies()).delete("fp_idle");
  redirect("/admin/login");
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const p1 = String(fd.get("password") ?? ""), p2 = String(fd.get("password2") ?? "");
  const bad = passwordProblem(p1); if (bad) return { error: bad };
  if (p1 !== p2) return { error: "Пароли не совпадают." };
  const sb = await supabaseServer();
  const { error } = await sb.auth.updateUser({ password: p1 });
  if (error) return { error: error.message.includes("different") ? "Новый пароль должен отличаться от старого." : "Не удалось сменить пароль." };
  await sb.rpc("mark_password_changed");
  return { ok: true, message: "Пароль обновлён." };
}

export async function ownerSetup(_: FormState, fd: FormData): Promise<FormState> {
  const code = s(fd.get("code"), 40), loginName = s(fd.get("login"), 32).toLowerCase(), full_name = s(fd.get("full_name"), 120);
  const p1 = String(fd.get("password") ?? ""), p2 = String(fd.get("password2") ?? "");
  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(loginName)) return { error: "Логин: 3–32 символа, латиница, цифры, точка, дефис." };
  const bad = passwordProblem(p1); if (bad) return { error: bad };
  if (p1 !== p2) return { error: "Пароли не совпадают." };
  const r = await fetch(`${SUPABASE_URL}/functions/v1/admin-users`, {
    method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${SUPABASE_ANON}`, apikey: SUPABASE_ANON },
    body: JSON.stringify({ action: "setup", code, login: loginName, full_name, password: p1 }), cache: "no-store",
  });
  const j = (await r.json().catch(() => ({}))) as { ok?: boolean; email?: string; error?: string };
  if (!r.ok || !j.email) return { error: j.error === "code" ? "Код не подошёл или уже использован." : "Не получилось создать владельца." };
  const sb = await supabaseServer();
  await sb.auth.signInWithPassword({ email: j.email, password: p1 });
  (await cookies()).set("fp_idle", String(Date.now()), { httpOnly: true, secure: true, sameSite: "lax", path: "/admin" });
  redirect("/admin");
}

export async function setUi(fd: FormData) {
  const v = fd.get("ui") === "dark" ? "dark" : "light";
  (await cookies()).set("fp_ui", v, { httpOnly: false, secure: true, sameSite: "lax", path: "/admin", maxAge: 60 * 60 * 24 * 365 });
}
