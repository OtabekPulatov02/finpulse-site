"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { str, l3, bool, int, UUID, publish } from "@/lib/form";
import type { FormState } from "@/app/admin/actions";

export async function saveFaq(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff("content");
  const id = str(fd, "id", 40);
  const row = { question: l3(fd, "question", 300), answer: l3(fd, "answer", 2000), is_visible: bool(fd, "is_visible"), sort: int(fd, "sort") };
  if (!row.question.ru || !row.answer.ru) return { error: "Нужны вопрос и ответ на русском." };
  const sb = await supabaseServer();
  const { error } = id && UUID.test(id) ? await sb.from("faqs").update(row).eq("id", id) : await sb.from("faqs").insert(row);
  if (error) return { error: "Не удалось сохранить." };
  publish(); revalidatePath("/admin/faq");
  return { ok: true, message: "Сохранено." };
}
export async function deleteFaq(fd: FormData) {
  await requireStaff("content");
  const id = str(fd, "id", 40); if (!UUID.test(id)) return;
  const sb = await supabaseServer();
  await sb.from("faqs").delete().eq("id", id);
  publish(); revalidatePath("/admin/faq");
}
