import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { SeoForm } from "./SeoForm";
export const metadata: Metadata = { title: "SEO и настройки" };
export default async function Settings() {
  await requireStaff("site");
  const sb = await supabaseServer();
  const { data } = await sb.from("site_settings").select("seo").eq("id", 1).single();
  return (
    <>
      <div><h1 style={{ fontSize: 28 }}>SEO и настройки</h1><p className="lede">Как сайт выглядит в поиске и в превью ссылок. Пустое поле оставляет текст шаблона.</p></div>
      <section className="card"><h2>Поисковая выдача</h2><SeoForm seo={(data?.seo ?? {}) as never} /></section>
    </>
  );
}
