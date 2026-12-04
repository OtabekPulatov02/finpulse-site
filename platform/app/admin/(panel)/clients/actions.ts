"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { str, bool, int, UUID, publish } from "@/lib/form";
import { uploadImage, removeImage } from "@/lib/upload";
import type { FormState } from "@/app/admin/actions";

export async function saveLogo(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff("content");
  const id = str(fd, "id", 40), url = str(fd, "url", 300);
  if (url && !/^https:\/\/[^\s"<>]+$/.test(url)) return { error: "Ссылка должна начинаться с https://" };
  const consent = bool(fd, "consent_on_file");
  if (bool(fd, "is_published") && !consent) return { error: "Логотип клиента публикуем только с его согласия: отметьте «Согласие получено»." };
  const row: Record<string, unknown> = { name: str(fd, "name", 120), url: url || null, consent_on_file: consent, is_published: bool(fd, "is_published") && consent, sort: int(fd, "sort") };
  if (!row.name) return { error: "Укажите название компании." };
  const sb = await supabaseServer();
  const old = id && UUID.test(id) ? (await sb.from("client_logos").select("logo_path").eq("id", id).single()).data : null;
  const up = await uploadImage(fd.get("logo"), "logos");
  if ("error" in up) return { error: up.error };
  if (!old && !up.path) return { error: "Загрузите логотип." };
  if (up.path) row.logo_path = up.path;
  const { error } = old ? await sb.from("client_logos").update(row).eq("id", id) : await sb.from("client_logos").insert(row);
  if (error) return { error: "Не удалось сохранить." };
  if (old?.logo_path && up.path) await removeImage(old.logo_path);
  publish(); revalidatePath("/admin/clients");
  return { ok: true, message: "Сохранено." };
}
export async function deleteLogo(fd: FormData) {
  await requireStaff("content");
  const id = str(fd, "id", 40); if (!UUID.test(id)) return;
  const sb = await supabaseServer();
  const { data } = await sb.from("client_logos").select("logo_path").eq("id", id).single();
  await sb.from("client_logos").delete().eq("id", id); await removeImage(data?.logo_path);
  publish(); revalidatePath("/admin/clients");
}
