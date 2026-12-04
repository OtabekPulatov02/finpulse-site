"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { l3, str, publish } from "@/lib/form";
import type { FormState } from "@/app/admin/actions";
export async function saveSeo(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireStaff("site");
  const sb = await supabaseServer();
  const { data: cur } = await sb.from("site_settings").select("seo").eq("id", 1).single();
  const lang = str(fd, "default_locale", 2);
  const { error } = await sb.from("site_settings").update({
    seo: { ...(cur?.seo ?? {}), title: l3(fd, "title", 70), description: l3(fd, "description", 170) },
    ...(["ru", "uz", "en"].includes(lang) ? { default_locale: lang } : {}), updated_by: me.id,
  }).eq("id", 1);
  if (error) return { error: "Не удалось сохранить." };
  publish(); revalidatePath("/admin/settings");
  return { ok: true, message: "Сохранено." };
}
