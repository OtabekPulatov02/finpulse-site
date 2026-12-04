"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { STATUSES } from "@/lib/fmt";
import type { FormState } from "@/app/admin/actions";

const UUID = /^[0-9a-f-]{36}$/;
export async function setStatus(fd: FormData) {
  await requireStaff("leadsEdit");
  const id = String(fd.get("id") ?? ""), status = String(fd.get("status") ?? "");
  if (!UUID.test(id) || !STATUSES.includes(status)) return;
  const sb = await supabaseServer();
  await sb.from("leads").update({ status }).eq("id", id);
  revalidatePath(`/admin/leads/${id}`); revalidatePath("/admin/leads");
}
export async function addNote(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireStaff("leadsEdit");
  const id = String(fd.get("id") ?? ""), text = String(fd.get("text") ?? "").trim().slice(0, 2000);
  if (!UUID.test(id) || !text) return { error: "Напишите текст заметки." };
  const sb = await supabaseServer();
  const { error } = await sb.from("lead_events").insert({ lead_id: id, actor: me.id, kind: "note", payload: { text } });
  if (error) return { error: "Не удалось сохранить заметку." };
  revalidatePath(`/admin/leads/${id}`);
  return { ok: true, message: "Заметка добавлена." };
}
export async function deleteLead(fd: FormData) {
  await requireStaff("site");
  const id = String(fd.get("id") ?? "");
  if (!UUID.test(id)) return;
  const sb = await supabaseServer();
  await sb.from("leads").delete().eq("id", id);
  revalidatePath("/admin/leads");
}
