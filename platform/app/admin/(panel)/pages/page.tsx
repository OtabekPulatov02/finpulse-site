import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { PageForm, type PageRow } from "./PageForm";
export const metadata: Metadata = { title: "Страницы" };
const PAGES: Record<string, [string, string]> = {
  accounting: ["Бухгалтерия", "Открывается по «Подробнее» на карточке «Бухгалтерия». В середине страницы показываются тарифы и доп. услуги из разделов «Тарифы» и «Услуги»."],
  about: ["О нас", "Пункт «О нас» в меню всех шаблонов. Ниже карточек — список услуг и отзывы, если они опубликованы."],
  privacy: ["Политика конфиденциальности", "Ссылка в подвале всех шаблонов и под каждой формой заявки. Текст: «## » в начале строки — заголовок, «- » — пункт списка, пустая строка — новый абзац."],
};
export default async function Pages({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  await requireStaff("content");
  const { p } = await searchParams;
  const page = p && p in PAGES ? p : "accounting";
  const sb = await supabaseServer();
  const { data } = await sb.from("sections").select("data").eq("key", `page_${page}`).maybeSingle();
  return (
    <>
      <div><h1>Страницы</h1><p className="lede">Внутренние страницы сайта. Оформление берётся из активного шаблона, текст общий для всех.</p></div>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <nav className="tabs" aria-label="Страницы">{Object.entries(PAGES).map(([k, [n]]) => <Link key={k} href={`?p=${k}`} aria-current={k === page ? "page" : undefined}>{n}</Link>)}</nav>
        <a className="btn sm" href={`/${page}`} target="_blank" rel="noopener">Открыть на сайте</a>
      </div>
      <p className="small muted">{PAGES[page][1]}</p>
      <section className="card"><PageForm key={page} page={page} data={(data?.data ?? {}) as PageRow} /></section>
    </>
  );
}
