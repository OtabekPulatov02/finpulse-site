import Link from "next/link";
import type { Metadata } from "next";
import { requireStaff, can } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { THEME_UI } from "@/lib/theme-ui";
import { activateTheme } from "./actions";
import { ThemeSettingsForm } from "./ThemeSettingsForm";
import { Submit } from "@/components/Submit";
export const metadata: Metadata = { title: "Шаблоны" };

export default async function Themes() {
  const me = await requireStaff("content");
  const sb = await supabaseServer();
  const [{ data: st }, { data: themes }] = await Promise.all([
    sb.from("site_settings").select("active_theme").eq("id", 1).single(),
    sb.from("themes").select("slug, settings").order("sort"),
  ]);
  const active = st?.active_theme ?? "a";
  const set = new Map((themes ?? []).map((t) => [t.slug, t.settings ?? {}]));
  return (
    <>
      <div><h1 style={{ fontSize: 28 }}>Шаблоны сайта</h1><p className="lede">Контент общий, меняется только оформление. Активный шаблон видят посетители; панель перекрашивается под него, чтобы было видно, что сейчас на сайте.</p></div>
      <div className="themes">
        {Object.entries(THEME_UI).map(([slug, t]) => (
          <article key={slug} className={`th${slug === active ? " on" : ""}`}>
            <div className="sw" style={{ background: slug === "d" ? t.accent : t.side.startsWith("rgba") ? "linear-gradient(135deg,#EEF1F6,#D9DEE8)" : t.side, color: slug === "c" || slug === "e" || slug === "h" ? t.ink : "#fff", border: "1px solid var(--line-soft)" }}>{slug.toUpperCase()}<i style={{ background: slug === "d" ? "#fff" : t.accent }} /></div>
            <div><b>{t.name}</b>{slug === active ? <span className="badge won" style={{ marginLeft: 8 }}>на сайте</span> : null}<div className="small muted">{t.note}</div></div>
            <div className="actions">
              <Link className="btn sm pri" href={`/admin/themes/${slug}`}>Редактировать</Link>
              <a className="btn sm" href={`/preview/${slug}`} target="_blank" rel="noopener">Открыть</a>
              {slug !== active && can(me, "site") ? <form action={activateTheme}><input type="hidden" name="slug" value={slug} /><Submit className="btn sm acc-o" pendingText="Включаем…">Включить на сайте</Submit></form> : null}
            </div>
          </article>
        ))}
        <article className="th soon"><b>Свой шаблон</b><span className="small">Скоро: конструктор из блоков на основе вашего брендбука.</span></article>
      </div>
      <section className="grid" style={{ gap: 10 }}>
        <h2 style={{ fontSize: 19 }}>Настройки внутри шаблона</h2>
        {Object.entries(THEME_UI).map(([slug, t]) => (
          <details className="sum" key={slug} open={slug === active}>
            <summary>{slug.toUpperCase()} · {t.name}{slug === active ? <span className="badge won">на сайте</span> : null}</summary>
            <div className="body"><ThemeSettingsForm slug={slug} s={set.get(slug) ?? {}} /></div>
          </details>
        ))}
      </section>
    </>
  );
}
