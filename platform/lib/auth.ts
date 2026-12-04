import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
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

export const getStaff = cache(async (): Promise<Staff | null> => {
  const sb = await supabaseServer();
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return null;
  const { data: p } = await sb.from("profiles").select("id, full_name, login, role, is_active, must_change_password").eq("id", u.user.id).single();
  if (!p || !p.is_active) return null;
  return { ...(p as Omit<Staff, "email">), email: u.user.email ?? null };
});

export async function requireStaff(cap?: Cap) {
  const s = await getStaff();
  if (!s) redirect("/admin/login?r=denied");
  if (cap && !can(s, cap)) redirect("/admin?r=forbidden");
  return s;
}

/** Calls the admin-users edge function with the caller's own access token. */
export async function adminUsers(body: Record<string, unknown>) {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return { ok: false, status: 401, data: { error: "auth" } as Record<string, unknown> };
  const r = await fetch(`${SUPABASE_URL}/functions/v1/admin-users`, {
    method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify(body), cache: "no-store",
  });
  return { ok: r.ok, status: r.status, data: (await r.json().catch(() => ({}))) as Record<string, unknown> };
}

export const passwordProblem = (p: string) =>
  p.length < 10 ? "Минимум 10 символов." : !/[A-Za-zА-Яа-я]/.test(p) || !/\d/.test(p) ? "Нужны буквы и цифры." : p.length > 128 ? "Слишком длинный пароль." : "";
