"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { str, l3, bool, int, UUID, publish } from "@/lib/form";
import { uploadImage, removeImage } from "@/lib/upload";
import type { FormState } from "@/app/admin/actions";

export async function saveTestimonial(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff("content");
  const id = str(fd, "id", 40);
  const consent = bool(fd, "consent_on_file");
  const row: Record<string, unknown> = { author: str(fd, "author", 120), company: str(fd, "company", 160) || null, role: l3(fd, "role", 120), quote: l3(fd, "quote", 800), consent_on_file: consent, is_published: bool(fd, "is_published") && consent, sort: int(fd, "sort") };
  if (!row.author || !(row.quote as { ru: string }).ru) return { error: "Нужны имя автора и текст отзыва." };
  if (bool(fd, "is_published") && !consent) return { error: "Опубликовать можно только с согласием клиента: отметьте «Согласие получено»." };
  const sb = await supabaseServer();
  const old = id && UUID.test(id) ? (await sb.from("testimonials").select("avatar_path").eq("id", id).single()).data : null;
  const up = await uploadImage(fd.get("avatar"), "avatars");
  if ("error" in up) return { error: up.error };
  if (up.path) row.avatar_path = up.path; else if (fd.get("avatar_remove") === "on") row.avatar_path = null;
  const { error } = old ? await sb.from("testimonials").update(row).eq("id", id) : await sb.from("testimonials").insert(row);
  if (error) return { error: "Не удалось сохранить." };
  if (old?.avatar_path && (up.path || row.avatar_path === null)) await removeImage(old.avatar_path);
  publish(); revalidatePath("/admin/testimonials");
  return { ok: true, message: "Сохранено." };
}
export async function deleteTestimonial(fd: FormData) {
  await requireStaff("content");
  const id = str(fd, "id", 40); if (!UUID.test(id)) return;
  const sb = await supabaseServer();
  const { data } = await sb.from("testimonials").select("avatar_path").eq("id", id).single();
  await sb.from("testimonials").delete().eq("id", id); await removeImage(data?.avatar_path);
  publish(); revalidatePath("/admin/testimonials");
}
