import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { SignIn } from "@/components/SignIn";
import { SetupForm } from "./SetupForm";
export const metadata: Metadata = { title: "Первый запуск" };

export default async function Page() {
  const sb = await supabaseServer();
  const { data: open } = await sb.rpc("owner_setup_open");
  if (!open) redirect("/admin/login");
  return <SignIn><SetupForm /></SignIn>;
}
