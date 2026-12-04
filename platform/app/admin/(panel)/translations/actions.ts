"use server";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { str, publish } from "@/lib/form";
import type { FormState } from "@/app/admin/actions";

export async function saveString(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireStaff("content");
  const key = str(fd, "key", 120);
  if (!/^[a-z0-9_.-]{2,120}$/i.test(key)) return { error: "Неверный ключ." };
  const row = { ru: str(fd, "ru", 2000), uz: str(fd, "uz", 2000), en: str(fd, "en", 2000), updated_by: me.id };
  if (!row.ru) return { error: "Русский текст обязателен." };
  const sb = await supabaseServer();
  const { error } = await sb.from("translations").update(row).eq("key", key);
  if (error) return { error: "Не сохранилось." };
  publish();
  return { ok: true, message: "Сохранено" };
}
