"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { str, l3, bool, num, int, UUID, publish } from "@/lib/form";
import type { FormState } from "@/app/admin/actions";

const lines = (s: string) => s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean).slice(0, 20);
export async function savePlan(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff("content");
  const id = str(fd, "id", 40);
  const ru = lines(str(fd, "features.ru", 3000)), uz = lines(str(fd, "features.uz", 3000)), en = lines(str(fd, "features.en", 3000));
  const row = {
    name: l3(fd, "name", 80), price: num(fd, "price"), currency: ["UZS", "USD"].includes(str(fd, "currency", 3)) ? str(fd, "currency", 3) : "UZS",
    price_prefix: l3(fd, "price_prefix", 20), period: l3(fd, "period", 40), note: l3(fd, "note", 300), cta: l3(fd, "cta", 40),
    features: ru.map((r, i) => ({ ru: r, uz: uz[i] ?? "", en: en[i] ?? "" })),
    is_visible: bool(fd, "is_visible"), is_highlighted: bool(fd, "is_highlighted"), sort: int(fd, "sort"),
  };
  if (!row.name.ru) return { error: "Укажите название тарифа на русском." };
  const sb = await supabaseServer();
  const { error } = id && UUID.test(id) ? await sb.from("pricing_plans").update(row).eq("id", id) : await sb.from("pricing_plans").insert(row);
  if (error) return { error: "Не удалось сохранить: нет прав или ошибка данных." };
  publish(); revalidatePath("/admin/pricing");
  return { ok: true, message: "Сохранено. Сайт уже показывает новую версию." };
}
export async function deletePlan(fd: FormData) {
  await requireStaff("content");
  const id = str(fd, "id", 40); if (!UUID.test(id)) return;
  const sb = await supabaseServer();
  await sb.from("pricing_plans").delete().eq("id", id);
  publish(); revalidatePath("/admin/pricing");
}
