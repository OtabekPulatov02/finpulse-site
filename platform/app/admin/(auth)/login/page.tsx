import type { Metadata } from "next";
import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import { AuthArt } from "@/components/AuthArt";
import { LoginForm } from "./LoginForm";
export const metadata: Metadata = { title: "Вход" };
const NOTES: Record<string, string> = { idle: "Сессия закрыта после 30 минут без действий. Войдите снова.", denied: "Войдите, чтобы продолжить." };

export default async function Page({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const { r } = await searchParams;
  const sb = await supabaseServer();
  const { data: open } = await sb.rpc("owner_setup_open");
  return (
    <div className="auth">
      <AuthArt title="Сайт, заявки и команда в одном месте" text="Управляйте контентом всех восьми шаблонов, тарифами и заявками." />
      <div className="panel">
        <div style={{ display: "grid", gap: 16, width: "min(400px,100%)" }}>
          <LoginForm note={r ? NOTES[r] : undefined} />
          {open ? <p className="small muted">Первый запуск? <Link href="/admin/setup">Создать учётную запись владельца</Link></p> : null}
        </div>
      </div>
    </div>
  );
}
