import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { AuthArt } from "@/components/AuthArt";
import { SetupForm } from "./SetupForm";
export const metadata: Metadata = { title: "Первый запуск" };

export default async function Page() {
  const sb = await supabaseServer();
  const { data: open } = await sb.rpc("owner_setup_open");
  if (!open) redirect("/admin/login");
  return (
    <div className="auth">
      <AuthArt title="Первый вход владельца" text="Создайте логин и пароль. Дальше сотрудников добавляете сами, с нужной ролью." />
      <div className="panel"><SetupForm /></div>
    </div>
  );
}
