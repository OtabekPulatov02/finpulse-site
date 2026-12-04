"use server";
import { revalidatePath } from "next/cache";
import { requireStaff, adminUsers, passwordProblem } from "@/lib/auth";
import { str, UUID } from "@/lib/form";
import type { FormState } from "@/app/admin/actions";

const ERR: Record<string, string> = { login: "Логин: 3–32 символа, латиница, цифры, точка, дефис.", login_taken: "Такой логин уже занят.", role: "Эту роль назначить нельзя.", password: "Пароль: от 10 символов, буквы и цифры.", forbidden: "Недостаточно прав.", self: "Себя так менять нельзя.", auth: "Сессия истекла, войдите заново." };
const msg = (r: { ok: boolean; data: Record<string, unknown> }, ok: string): FormState => r.ok ? { ok: true, message: ok } : { error: ERR[String(r.data.error)] ?? "Не получилось." };

export async function createStaff(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff("team");
  const p = String(fd.get("password") ?? ""); const bad = passwordProblem(p); if (bad) return { error: bad };
  const r = await adminUsers({ action: "create", login: str(fd, "login", 32).toLowerCase(), full_name: str(fd, "full_name", 120), role: str(fd, "role", 20), password: p });
  revalidatePath("/admin/team");
  return msg(r, "Сотрудник добавлен. Передайте ему логин и временный пароль: при первом входе он задаст свой.");
}
export async function updateStaff(fd: FormData) {
  await requireStaff("team");
  const id = str(fd, "id", 40); if (!UUID.test(id)) return;
  const body: Record<string, unknown> = { action: "update", id };
  if (fd.has("role")) body.role = str(fd, "role", 20);
  if (fd.has("is_active")) body.is_active = str(fd, "is_active", 5) === "true";
  await adminUsers(body);
  revalidatePath("/admin/team");
}
export async function resetStaffPassword(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff("team");
  const id = str(fd, "id", 40), p = String(fd.get("password") ?? "");
  if (!UUID.test(id)) return { error: "Нет сотрудника." };
  const bad = passwordProblem(p); if (bad) return { error: bad };
  return msg(await adminUsers({ action: "reset_password", id, password: p }), "Пароль сброшен. Сотрудник сменит его при входе.");
}
export async function deleteStaff(fd: FormData) {
  await requireStaff("team");
  const id = str(fd, "id", 40); if (!UUID.test(id)) return;
  await adminUsers({ action: "delete", id });
  revalidatePath("/admin/team");
}
