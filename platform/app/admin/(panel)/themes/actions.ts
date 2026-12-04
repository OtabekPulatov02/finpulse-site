"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { str, l3, bool, publish } from "@/lib/form";
import type { FormState } from "@/app/admin/actions";

const SLUGS = ["a", "b", "c", "d", "e", "f", "g", "h"];
export async function activateTheme(fd: FormData) {
  const me = await requireStaff("site");
  const slug = str(fd, "slug", 2); if (!SLUGS.includes(slug)) return;
  const sb = await supabaseServer();
  await sb.from("site_settings").update({ active_theme: slug, updated_by: me.id }).eq("id", 1);
  publish(); revalidatePath("/admin", "layout");
}
export async function saveThemeSettings(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff("content");
  const slug = str(fd, "slug", 2); if (!SLUGS.includes(slug)) return { error: "Неизвестный шаблон." };
  const link = str(fd, "banner_link", 300);
  if (link && !/^(#[\w-]+|https:\/\/[^\s"<>]+)$/.test(link)) return { error: "Ссылка баннера: #раздел или https://…" };
  const sb = await supabaseServer();
  const { data: cur } = await sb.from("themes").select("settings").eq("slug", slug).single();
  const lv = str(fd, "loader_variant", 6);
  const settings = {
    ...(cur?.settings ?? {}),
    banner: { enabled: bool(fd, "banner_enabled"), text: l3(fd, "banner_text", 160), link: link || "#pricing" },
    show_pricing: bool(fd, "show_pricing"), show_relocation: bool(fd, "show_relocation"), show_faq: bool(fd, "show_faq"),
    ...(lv === "dark" || lv === "light" ? { loader_variant: lv } : {}),
  };
  if (lv === "auto") delete (settings as Record<string, unknown>).loader_variant;
  const { error } = await sb.from("themes").update({ settings }).eq("slug", slug);
  if (error) return { error: "Не удалось сохранить." };
  publish(); revalidatePath("/admin/themes");
  return { ok: true, message: "Настройки шаблона сохранены." };
}
