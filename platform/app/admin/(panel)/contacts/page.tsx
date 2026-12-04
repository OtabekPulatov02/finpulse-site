import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { ContactsForm } from "./ContactsForm";
export const metadata: Metadata = { title: "Контакты" };
export default async function Contacts() {
  await requireStaff("content");
  const sb = await supabaseServer();
  const { data } = await sb.from("contacts").select("*").eq("id", 1).single();
  return (
    <>
      <div><h1 style={{ fontSize: 28 }}>Контакты</h1><p className="lede">Одно место для телефона, почты, адреса и соцсетей. Подставляются во все шаблоны: шапку, подвал и блок контактов.</p></div>
      <ContactsForm c={data ?? {}} />
    </>
  );
}
