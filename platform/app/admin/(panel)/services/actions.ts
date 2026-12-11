"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { str, l3, bool, num, int, UUID, SLUG, publish } from "@/lib/form";
import type { FormState } from "@/app/admin/actions";
import { ICON_KEYS } from "@/lib/site-icons";

const CATS = ["main", "extra", "relocation"];
export async function saveService(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff("content");
  const id = str(fd, "id", 40);
  const slug = str(fd, "slug", 50).toLowerCase();
  const row = {
    slug, category: CATS.includes(str(fd, "category", 20)) ? str(fd, "category", 20) : "extra",
    title: l3(fd, "title", 120), summary: l3(fd, "summary", 600), price: num(fd, "price"),
    price_prefix: l3(fd, "price_prefix", 20), price_unit: l3(fd, "price_unit", 40),
    is_visible: bool(fd, "is_visible"), is_featured: bool(fd, "is_featured"), sort: int(fd, "sort"),
    icon: ICON_KEYS.includes(str(fd, "icon", 30)) ? str(fd, "icon", 30) : null,
    link: /^(\/[a-z0-9\-\/]*|#[\w-]+)?$/.test(str(fd, "link", 120)) ? str(fd, "link", 120) || null : null,
  };
  if (!SLUG.test(slug)) return { error: "Код услуги: латиница, цифры и дефис, от 2 символов." };
  if (!row.title.ru) return { error: "Укажите название на русском." };
  const sb = await supabaseServer();
  const { error } = id && UUID.test(id) ? await sb.from("services").update(row).eq("id", id) : await sb.from("services").insert(row);
  if (error) return { error: error.code === "23505" ? "Такой код услуги уже есть." : "Не удалось сохранить." };
  publish(); revalidatePath("/admin/services");
  return { ok: true, message: "Сохранено." };
}
export async function deleteService(fd: FormData) {
  await requireStaff("content");
  const id = str(fd, "id", 40); if (!UUID.test(id)) return;
  const sb = await supabaseServer();
  await sb.from("services").delete().eq("id", id);
  publish(); revalidatePath("/admin/services");
}
