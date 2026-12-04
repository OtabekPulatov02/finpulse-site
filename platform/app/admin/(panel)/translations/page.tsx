import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { Row } from "./Row";
export const metadata: Metadata = { title: "Тексты и переводы" };
const GROUPS: Record<string, string> = { "": "Все", nav: "Меню", cta: "Кнопки", pricing: "Тарифы", lead: "Форма заявки", dir: "Направления", a: "Шаблон A", b: "Шаблон B", c: "Шаблон C", d: "Шаблон D", e: "Шаблон E", f: "Шаблон F", g: "Шаблон G", h: "Шаблон H" };

export default async function Translations({ searchParams }: { searchParams: Promise<{ q?: string; g?: string; empty?: string }> }) {
  await requireStaff("content");
  const sp = await searchParams;
  const q = (sp.q ?? "").replace(/[,()%*\\]/g, " ").trim().slice(0, 60), g = sp.g && sp.g in GROUPS ? sp.g : "";
  const sb = await supabaseServer();
  let query = sb.from("translations").select("key, ru, uz, en, context").not("key", "like", "x.%").order("key");
  if (g) query = query.eq("context", g);
  if (q) query = query.or(`key.ilike.%${q}%,ru.ilike.%${q}%,uz.ilike.%${q}%,en.ilike.%${q}%`);
  let { data } = await query;
  if (sp.empty) data = (data ?? []).filter((r) => !r.uz || !r.en);
  return (
    <>
      <div><h1 style={{ fontSize: 28 }}>Тексты и переводы</h1><p className="lede">Общие строки сайта на трёх языках: меню, кнопки, форма, тарифы. Тексты конкретного шаблона правятся в «Шаблоны → Редактировать». Пустые переводы подсвечены красным.</p></div>
      <nav className="tabs" aria-label="Группы">{Object.entries(GROUPS).map(([k, v]) => <Link key={k} href={`?${new URLSearchParams({ ...(k ? { g: k } : {}), ...(q ? { q } : {}) })}`} aria-current={g === k ? "page" : undefined}>{v}</Link>)}</nav>
      <form className="row" role="search">{g ? <input type="hidden" name="g" value={g} /> : null}<input className="in" style={{ maxWidth: 320 }} name="q" defaultValue={q} placeholder="Поиск по тексту или ключу" aria-label="Поиск" /><label className="check"><input type="checkbox" name="empty" value="1" defaultChecked={!!sp.empty} />Только без перевода</label><button className="btn" type="submit">Найти</button></form>
      <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Ключ</th><th>Русский</th><th>O‘zbekcha</th><th>English</th><th /></tr></thead>
        <tbody>{data?.length ? data.map((r) => <Row key={r.key} r={r} />) : <tr><td colSpan={5} className="empty">Ничего не нашлось.</td></tr>}</tbody></table></div>
    </>
  );
}
