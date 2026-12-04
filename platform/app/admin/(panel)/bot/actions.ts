"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { l3, str } from "@/lib/form";
import type { FormState } from "@/app/admin/actions";

export async function saveGreeting(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff("bot");
  const sb = await supabaseServer();
  const { error } = await sb.from("bot_settings").update({ greeting: l3(fd, "greeting", 800) }).eq("id", 1);
  if (error) return { error: "Не удалось сохранить." };
  revalidatePath("/admin/bot");
  return { ok: true, message: "Приветствие обновлено." };
}
export async function botAction(fd: FormData) {
  await requireStaff("bot");
  const a = str(fd, "a", 20);
  const sb = await supabaseServer();
  const code = Array.from(crypto.getRandomValues(new Uint8Array(4))).map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  if (a === "rotate") await sb.from("bot_settings").update({ bind_code: code }).eq("id", 1);
  if (a === "unbind_leads") await sb.from("bot_settings").update({ leads_chat_id: null }).eq("id", 1);
  if (a === "unbind_support") await sb.from("bot_settings").update({ support_chat_id: null }).eq("id", 1);
  revalidatePath("/admin/bot");
}
