import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { requireStaff, can } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { LottiePreview } from "./LottiePreview";
import { LoaderSettings, UploadLoader } from "./Forms";
import { deleteLoader } from "./actions";
import { Submit } from "@/components/Submit";
export const metadata: Metadata = { title: "Загрузчик" };
const builtin = async (slug: string, v: string) => { try { return JSON.parse(await readFile(path.join(process.cwd(), "loaders", `${slug}-${v}.json`), "utf8")); } catch { return null; } };

export default async function Loaders() {
  const me = await requireStaff("content");
  const sb = await supabaseServer();
  const [{ data: st }, { data: rows }] = await Promise.all([
    sb.from("site_settings").select("active_loader, loader_mode").eq("id", 1).single(),
    sb.from("loaders").select("slug, name, lottie_dark, lottie_light, is_enabled").order("updated_at"),
  ]);
  const list = await Promise.all((rows ?? []).map(async (r) => ({ ...r, dark: r.lottie_dark ?? (await builtin(r.slug, "dark")), light: r.lottie_light ?? (await builtin(r.slug, "light")), builtin: ["silk", "bars"].includes(r.slug) })));
  return (
    <>
      <div><h1 style={{ fontSize: 28 }}>Загрузчик сайта</h1><p className="lede">Анимация при открытии сайта. Можно загрузить свою из LottieFiles или After Effects.</p></div>
      <section className="card"><h2>На сайте</h2><LoaderSettings loaders={list.map((l) => ({ slug: l.slug, name: l.name }))} active={st?.active_loader ?? "silk"} mode={st?.loader_mode ?? "full"} canSwitch={can(me, "site")} /></section>
      <div className="grid g2">
        {list.map((l) => (
          <section key={l.slug} className="card">
            <h2>{l.name} {l.slug === st?.active_loader ? <span className="badge won">активен</span> : null} {l.builtin ? <span className="badge">встроенный</span> : null}</h2>
            <div className="grid g2"><LottiePreview data={l.dark} bg="#F4F6F9" /><LottiePreview data={l.light} bg="#1C1E2A" /></div>
            {!l.builtin && l.slug !== st?.active_loader ? <form action={deleteLoader} style={{ marginTop: 12 }}><input type="hidden" name="slug" value={l.slug} /><Submit className="btn dng sm" pendingText="Удаляем…">Удалить</Submit></form> : null}
          </section>
        ))}
      </div>
      <section className="card"><h2>Добавить свой</h2><UploadLoader /></section>
    </>
  );
}
