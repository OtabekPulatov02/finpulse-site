import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { themeModel, sectionName } from "@/lib/theme-model";
import { THEME_UI } from "@/lib/theme-ui";
import { sectionAction } from "./actions";
import { LineRow, PreviewFrame, GotoButton } from "./Editor";
export const metadata: Metadata = { title: "Редактор шаблона" };

export default async function ThemeEditor({ params }: { params: Promise<{ slug: string }> }) {
  await requireStaff("content");
  const { slug } = await params;
  const t = THEME_UI[slug]; if (!t) notFound();
  const sb = await supabaseServer();
  const [{ items, sections }, { data: th }, { data: rows }, { data: st }] = await Promise.all([
    themeModel(slug),
    sb.from("themes").select("settings").eq("slug", slug).single(),
    sb.from("translations").select("key, ru, uz, en").like("key", `x.${slug}.%`),
    sb.from("site_settings").select("active_theme").eq("id", 1).single(),
  ]);
  const layout = ((th?.settings as Record<string, unknown>)?.layout ?? {}) as { order?: string[]; hidden?: string[] };
  const ov = new Map((rows ?? []).map((r) => [r.key, [r.ru ?? "", r.uz ?? "", r.en ?? ""] as [string, string, string]]));
  const hidden = new Set(layout.hidden ?? []);
  const ids = sections.map((s) => s.id);
  const order = [...(layout.order ?? []).filter((id) => ids.includes(id)), ...ids.filter((id) => !(layout.order ?? []).includes(id))];
  const secs = order.map((id) => sections.find((s) => s.id === id)!);
  const groups = ["header", ...order, "footer", "page"].map((id) => ({ id, items: items.filter((i) => i.section === id) })).filter((g) => g.items.length);
  const changed = (rows ?? []).length;
  return (
    <>
      <div className="row"><Link className="btn sm ghost" href="/admin/themes">← Все шаблоны</Link></div>
      <div className="row" style={{ alignItems: "baseline" }}>
        <h1 style={{ fontSize: 28 }}>{slug.toUpperCase()} · {t.name}</h1>
        {st?.active_theme === slug ? <span className="badge won">на сайте</span> : <span className="badge">не активен</span>}
        <span className="small muted">{items.length} строк, изменено {changed}</span>
      </div>
      <p className="lede">Порядок и видимость блоков, любой текст на трёх языках. Общие блоки (тарифы, вопросы, контакты) редактируются в своих разделах и меняются сразу во всех шаблонах.</p>
      <div className="editor">
        <div className="grid" style={{ gap: 16, alignContent: "start" }}>
          <section className="card">
            <h2>Блоки страницы</h2>
            <ol className="blocks">
              {secs.map((s, i) => (
                <li key={s.id} className={hidden.has(s.id) ? "off" : ""}>
                  <span className="n">{i + 1}</span>
                  <span className="t"><b>{sectionName(s.id, s.title)}</b><small className="muted">{s.title !== sectionName(s.id, s.title) ? s.title : `#${s.id}`}</small></span>
                  <form action={sectionAction} className="row" style={{ gap: 4, flexWrap: "nowrap" }}>
                    <input type="hidden" name="slug" value={slug} /><input type="hidden" name="id" value={s.id} /><input type="hidden" name="all" value={order.join(",")} />
                    <GotoButton id={s.id} />
                    <button className="btn sm" name="op" value="up" disabled={i === 0} aria-label="Выше">↑</button>
                    <button className="btn sm" name="op" value="down" disabled={i === secs.length - 1} aria-label="Ниже">↓</button>
                    <button className={`btn sm${hidden.has(s.id) ? " acc" : ""}`} name="op" value="toggle">{hidden.has(s.id) ? "Показать" : "Скрыть"}</button>
                  </form>
                </li>
              ))}
            </ol>
            {layout.order || layout.hidden?.length ? <form action={sectionAction} style={{ marginTop: 12 }}><input type="hidden" name="slug" value={slug} /><input type="hidden" name="id" value="reset" /><button className="btn sm ghost" name="op" value="reset">Вернуть порядок шаблона</button></form> : null}
          </section>
          <section className="grid" style={{ gap: 10 }}>
            <h2 style={{ fontSize: 17 }}>Тексты</h2>
            {groups.map((g, gi) => (
              <details className="sum" key={g.id} open={gi === 1}>
                <summary>{sectionName(g.id, sections.find((s) => s.id === g.id)?.title)} <span className="small muted">{g.items.length}</span>{g.items.some((i) => ov.has(i.key)) ? <span className="badge new">есть правки</span> : null}</summary>
                <div className="body lines">{g.items.map((it) => <LineRow key={it.key} slug={slug} k={it.key} original={it.text} ov={ov.get(it.key)} />)}</div>
              </details>
            ))}
          </section>
        </div>
        <PreviewFrame slug={slug} />
      </div>
    </>
  );
}
