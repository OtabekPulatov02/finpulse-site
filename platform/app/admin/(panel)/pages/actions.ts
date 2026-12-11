"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { str, l3, publish } from "@/lib/form";
import { ICON_KEYS } from "@/lib/site-icons";
import type { FormState } from "@/app/admin/actions";

const PAGES = ["accounting", "about", "privacy"];
export async function savePage(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireStaff("content");
  const page = str(fd, "page", 20); if (!PAGES.includes(page)) return { error: "Неизвестная страница." };
  const n = Math.min(12, Math.max(0, parseInt(str(fd, "n", 3), 10) || 0));
  const items = Array.from({ length: n }, (_, i) => ({
    icon: ICON_KEYS.includes(str(fd, `items.${i}.icon`, 30)) ? str(fd, `items.${i}.icon`, 30) : "spark",
    title: l3(fd, `items.${i}.title`, 80), text: l3(fd, `items.${i}.text`, 200),
  })).filter((it) => it.title.ru);
  const updated = /^\d{4}-\d{2}-\d{2}$/.test(str(fd, "updated", 10)) ? str(fd, "updated", 10) : undefined;
  const data = page === "privacy"
    ? { title: l3(fd, "title", 80), lede: l3(fd, "lede", 300), body: l3(fd, "body", 20000), updated }
    : { title: l3(fd, "title", 80), lede: l3(fd, "lede", 300), items, outro: l3(fd, "outro", 200) };
  if (!data.title.ru) return { error: "Нужен заголовок страницы." };
  const sb = await supabaseServer();
  const { error } = await sb.from("sections").upsert({ key: `page_${page}`, data, is_visible: true, updated_by: me.id });
  if (error) return { error: "Не удалось сохранить." };
  publish(); revalidatePath("/admin/pages");
  return { ok: true, message: "Страница обновлена." };
}
