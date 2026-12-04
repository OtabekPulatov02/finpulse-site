import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { PasswordForm } from "./PasswordForm";
export const metadata: Metadata = { title: "Пароль" };
export default async function Password({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const me = await requireStaff();
  const { r } = await searchParams;
  return (
    <>
      <div><h1 style={{ fontSize: 28 }}>Пароль</h1><p className="lede">{r === "first" || me.must_change_password ? "Пароль выдал администратор. Задайте свой, чтобы продолжить работу." : `Логин: ${me.login ?? me.email}.`}</p></div>
      <section className="card"><PasswordForm /></section>
    </>
  );
}
