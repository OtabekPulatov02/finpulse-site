import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { supabaseServer } from "@/lib/supabase/server";
import { SUPABASE_URL } from "@/lib/env";

export type Role = "owner" | "admin" | "content_manager" | "leads_manager" | "support" | "viewer";
export type Staff = { id: string; full_name: string | null; login: string | null; role: Role; is_active: boolean; must_change_password: boolean; email: string | null };

export const ROLE_LABEL: Record<Role, string> = {
  owner: "Владелец", admin: "Администратор", content_manager: "Контент-менеджер", leads_manager: "Менеджер заявок", support: "Поддержка", viewer: "Наблюдатель",
};

/** Who may do what. Mirrors the RLS policies; the database stays the final gate. */
export const CAN = {
  leads: ["owner", "admin", "leads_manager", "support", "viewer"],
  leadsEdit: ["owner", "admin", "leads_manager", "support"],
  content: ["owner", "admin", "content_manager"],
  site: ["owner", "admin"],
  team: ["owner", "admin"],
  audit: ["owner", "admin"],
  bot: ["owner", "admin"],
  support: ["owner", "admin", "support"],
} satisfies Record<string, Role[]>;
export type Cap = keyof typeof CAN;
export const can = (s: Pick<Staff, "role">, cap: Cap) => (CAN[cap] as Role[]).includes(s.role);

// Local visual QA only: `FP_DEV_MOCK=1 next dev`. Never active in production builds; data access still goes through RLS as anon.
const MOCK = process.env.NODE_ENV === "development" && process.env.FP_DEV_MOCK === "1" && !process.env.VERCEL;

export const getStaff = cache(async (): Promise<Staff | null> => {
  if (MOCK) return { id: "00000000-0000-0000-0000-000000000000", full_name: "Отабек", login: "otabek", role: "owner", is_active: true, must_change_password: false, email: null };
  const sb = await supabaseServer();
  // the proxy has already verified the session and passes the user id (it strips any client-sent value)
  let uid = (await headers()).get("x-fp-uid");
  if (!uid || !/^[0-9a-f-]{36}$/.test(uid)) { const { data: u } = await sb.auth.getUser(); uid = u.user?.id ?? null; }
  if (!uid) return null;
  // RLS still applies: the query runs with the caller's own JWT, so a profile is only visible to its owner or an admin
  const { data: p } = await sb.from("profiles").select("id, full_name, login, role, is_active, must_change_password").eq("id", uid).single();
  if (!p || !p.is_active) return null;
  return { ...(p as Omit<Staff, "email">), email: null };
});

export async function requireStaff(cap?: Cap) {
  const s = await getStaff();
  if (!s) redirect("/admin/login?r=denied");
  if (cap && !can(s, cap)) redirect("/admin?r=forbidden");
  return s;
}

/** Calls the admin-users edge function with the caller's own access token. */
export async function adminUsers(body: Record<string, unknown>) { return callFn("admin-users", body); }

/** Calls an edge function as the signed-in staff member (their JWT decides what is allowed). */
export async function callFn(name: string, body: Record<string, unknown>) {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return { ok: false, status: 401, data: { error: "auth" } as Record<string, unknown> };
  const r = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
    method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify(body), cache: "no-store",
  });
  return { ok: r.ok, status: r.status, data: (await r.json().catch(() => ({}))) as Record<string, unknown> };
}

export const passwordProblem = (p: string) =>
  p.length < 10 ? "Минимум 10 символов." : !/[A-Za-zА-Яа-я]/.test(p) || !/\d/.test(p) ? "Нужны буквы и цифры." : p.length > 128 ? "Слишком длинный пароль." : "";
