"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { str, l3, publish } from "@/lib/form";
import type { FormState } from "@/app/admin/actions";

const handle = (v: string) => v.replace(/^https?:\/\/(t\.me|www\.instagram\.com|instagram\.com)\//i, "").replace(/^@/, "").replace(/[^A-Za-z0-9_.]/g, "").slice(0, 40);
const url = (v: string) => (v && /^https:\/\/[^\s"<>]+$/.test(v) ? v.slice(0, 300) : "");
export async function saveContacts(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireStaff("content");
  const phone = str(fd, "phone", 40), email = str(fd, "email", 120);
  if (phone && !/^\+?[0-9 ()-]{7,20}$/.test(phone)) return { error: "Телефон: цифры, пробелы и +, например +998 55 500 59 99." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: "Проверьте e-mail." };
  const row = {
    phone: phone || null, phone_alt: str(fd, "phone_alt", 40) || null, email: email || null, address: l3(fd, "address", 200), work_hours: l3(fd, "work_hours", 120),
    telegram: handle(str(fd, "telegram", 80)) || null, instagram: handle(str(fd, "instagram", 80)) || null, whatsapp: str(fd, "whatsapp", 40).replace(/[^\d+]/g, "") || null,
    facebook: url(str(fd, "facebook", 300)) || null, linkedin: url(str(fd, "linkedin", 300)) || null, youtube: url(str(fd, "youtube", 300)) || null,
    map_url: url(str(fd, "map_url", 300)) || null, legal_name: str(fd, "legal_name", 160) || null, updated_by: me.id,
  };
  const sb = await supabaseServer();
  const { error } = await sb.from("contacts").update(row).eq("id", 1);
  if (error) return { error: "Не удалось сохранить." };
  publish(); revalidatePath("/admin/contacts");
  return { ok: true, message: "Контакты обновлены на всех шаблонах." };
}
