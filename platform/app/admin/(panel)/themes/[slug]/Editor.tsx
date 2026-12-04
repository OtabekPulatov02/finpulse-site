"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { saveLine } from "./actions";
import { TranslateOne } from "@/components/Translate";
import type { FormState } from "@/app/admin/actions";

export function LineRow({ slug, k, original, ov }: { slug: string; k: string; original: string; ov?: [string, string, string] }) {
  const [s, act, pending] = useActionState<FormState, FormData>(saveLine, null);
  const [open, setOpen] = useState(!!(ov && (ov[1] || ov[2])));
  const changed = !!ov && !!(ov[0] || ov[1] || ov[2]);
  useEffect(() => { if (s?.ok) window.dispatchEvent(new Event("fp:saved")); }, [s]);
  const long = original.length > 70;
  const F = (name: string, v: string, label: string) => long
    ? <textarea name={name} data-lang={name} defaultValue={v} rows={Math.min(5, Math.ceil(original.length / 60))} aria-label={label} />
    : <input className="in" name={name} data-lang={name} defaultValue={v} aria-label={label} />;
  return (
    <form action={act} data-l3 className={`line${changed ? " is-changed" : ""}`}>
      <input type="hidden" name="slug" value={slug} /><input type="hidden" name="key" value={k} /><input type="hidden" name="original" value={original} />
      {F("ru", ov?.[0] || original, `Текст: ${original.slice(0, 40)}`)}
      <div className="grid g2" style={{ gap: 8 }} hidden={!open}>{F("uz", ov?.[1] ?? "", "O‘zbekcha")}{F("en", ov?.[2] ?? "", "English")}</div>
      <div className="row small" style={{ gap: 8 }}>
        <button className="btn sm" type="submit" disabled={pending}>{pending ? "…" : "Сохранить"}</button>
        {!open ? <button type="button" className="btn sm ghost" onClick={() => setOpen(true)}>UZ / EN</button> : null}
        <TranslateOne onDone={() => setOpen(true)} />
        {changed ? <span className="badge new">изменено</span> : null}
        {s ? <span className={`msg ${s.error ? "err" : "ok"}`} role="status">{s.error || s.message}</span> : null}
      </div>
    </form>
  );
}

export function PreviewFrame({ slug }: { slug: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState<"desk" | "mob">("desk");
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => el.style.setProperty("--k", String(Math.min(1, el.clientWidth / 1280))));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const on = () => { const f = ref.current; if (!f?.contentWindow) return; const y = f.contentWindow.scrollY; f.onload = () => f.contentWindow?.scrollTo(0, y); f.contentWindow.location.reload(); };
    const go = (e: Event) => { const id = (e as CustomEvent<string>).detail; ref.current?.contentWindow?.document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); };
    window.addEventListener("fp:saved", on); window.addEventListener("fp:goto", go);
    return () => { window.removeEventListener("fp:saved", on); window.removeEventListener("fp:goto", go); };
  }, []);
  return (
    <div className="pv">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="tabs" role="group" aria-label="Ширина предпросмотра">
          <a href="#" aria-current={w === "desk" ? "page" : undefined} onClick={(e) => { e.preventDefault(); setW("desk"); }}>Компьютер</a>
          <a href="#" aria-current={w === "mob" ? "page" : undefined} onClick={(e) => { e.preventDefault(); setW("mob"); }}>Телефон</a>
        </div>
        <a className="btn sm ghost" href={`/preview/${slug}`} target="_blank" rel="noopener">Открыть отдельно</a>
      </div>
      <div ref={box} className={`pv-box ${w}`}><iframe ref={ref} src={`/preview/${slug}?embed=1`} title="Предпросмотр шаблона" /></div>
    </div>
  );
}

export function GotoButton({ id }: { id: string }) {
  return <button type="button" className="btn sm ghost" onClick={() => window.dispatchEvent(new CustomEvent("fp:goto", { detail: id }))} aria-label="Прокрутить предпросмотр к блоку" title="Показать в предпросмотре">◎</button>;
}
