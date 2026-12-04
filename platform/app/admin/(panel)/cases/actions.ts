"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { str, l3, bool, int, UUID, publish } from "@/lib/form";
import { uploadImage, removeImage } from "@/lib/upload";
import type { FormState } from "@/app/admin/actions";

export async function saveCase(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff("content");
  const id = str(fd, "id", 40);
  const row: Record<string, unknown> = {
    title: l3(fd, "title", 160), client: l3(fd, "client", 160), task: l3(fd, "task", 600), solution: l3(fd, "solution", 600), result: l3(fd, "result", 400),
    service_slug: str(fd, "service_slug", 50) || null, is_published: bool(fd, "is_published"), sort: int(fd, "sort"),
  };
  if (!(row.title as { ru: string }).ru) return { error: "Нужен заголовок кейса на русском." };
  const sb = await supabaseServer();
  const old = id && UUID.test(id) ? (await sb.from("cases").select("image_path").eq("id", id).single()).data : null;
  const up = await uploadImage(fd.get("image"), "cases");
  if ("error" in up) return { error: up.error };
  if (up.path) row.image_path = up.path; else if (fd.get("image_remove") === "on") row.image_path = null;
  const { error } = old ? await sb.from("cases").update(row).eq("id", id) : await sb.from("cases").insert(row);
  if (error) return { error: "Не удалось сохранить." };
  if (old?.image_path && (up.path || row.image_path === null)) await removeImage(old.image_path);
  publish(); revalidatePath("/admin/cases");
  return { ok: true, message: "Сохранено." };
}
export async function deleteCase(fd: FormData) {
  await requireStaff("content");
  const id = str(fd, "id", 40); if (!UUID.test(id)) return;
  const sb = await supabaseServer();
  const { data } = await sb.from("cases").select("image_path").eq("id", id).single();
  await sb.from("cases").delete().eq("id", id); await removeImage(data?.image_path);
  publish(); revalidatePath("/admin/cases");
}
