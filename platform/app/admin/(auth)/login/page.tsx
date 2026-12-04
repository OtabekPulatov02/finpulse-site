import type { Metadata } from "next";
import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import { SignIn } from "@/components/SignIn";
import { LoginForm } from "./LoginForm";
export const metadata: Metadata = { title: "Вход" };
const NOTES: Record<string, string> = { idle: "Сессия закрыта после 30 минут без действий. Войдите снова.", denied: "Войдите, чтобы продолжить." };

export default async function Page({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const { r } = await searchParams;
  const sb = await supabaseServer();
  const { data: open } = await sb.rpc("owner_setup_open");
  return (
    <SignIn>
      <LoginForm note={r ? NOTES[r] : undefined} />
      {open ? <p className="foot" style={{ marginTop: 16 }}>Первый запуск? <Link href="/admin/setup">Создать владельца</Link></p> : null}
    </SignIn>
  );
}
