"use client";
import { useState } from "react";
import { translateTexts } from "@/app/admin/translate-action";

type Lang = "ru" | "uz" | "en";
const ORDER: Lang[] = ["ru", "uz", "en"];
type Field = HTMLInputElement | HTMLTextAreaElement;

/** Fields of one multilingual group: elements with data-lang inside a [data-l3] container (or joined by data-l3-group). */
export function fieldsOf(group: Element): Record<Lang, Field | undefined> {
  const r = {} as Record<Lang, Field | undefined>;
  const id = group.getAttribute("data-l3-group");
  const els = id ? document.querySelectorAll<Field>(`[data-l3-for="${id}"]`) : group.querySelectorAll<Field>("[data-lang]");
  els.forEach((el) => { r[el.dataset.lang as Lang] = el; });
  return r;
}
const setVal = (el: Field, v: string) => {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, v);
  el.dispatchEvent(new Event("input", { bubbles: true }));
};
/** Source language: the one edited last, else the first filled in ru, uz, en order. */
function sourceOf(f: Record<Lang, Field | undefined>): Lang | null {
  const last = ORDER.filter((l) => f[l]?.value.trim()).sort((a, b) => Number(f[b]?.dataset.edited ?? 0) - Number(f[a]?.dataset.edited ?? 0))[0];
  return last ?? null;
}
// remember which language was typed last
if (typeof window !== "undefined" && !(window as unknown as { __fpTr?: boolean }).__fpTr) {
  (window as unknown as { __fpTr?: boolean }).__fpTr = true;
  document.addEventListener("input", (e) => { const t = e.target as Field; if (t?.dataset?.lang && e.isTrusted) t.dataset.edited = String(Date.now()); }, true);
}

/** Button inside a group: translate from the language typed last into the other two (overwrites them). */
export function TranslateOne({ onDone }: { onDone?: () => void }) {
  const [st, setSt] = useState<"" | "busy" | string>("");
  return (
    <span className="tr-one">
      <button type="button" className="btn sm ghost tr-btn" disabled={st === "busy"} onClick={async (e) => {
        const g = (e.currentTarget as HTMLElement).closest("[data-l3],[data-l3-group]"); if (!g) return;
        const f = fieldsOf(g), from = sourceOf(f);
        if (!from) { setSt("Сначала напишите текст на одном языке"); return; }
        setSt("busy");
        const r = await translateTexts([{ text: f[from]!.value, from }]);
        if (!r.ok) { setSt(r.error); return; }
        ORDER.filter((l) => l !== from).forEach((l) => { if (f[l]) setVal(f[l]!, r.out[0][l]); });
        setSt(""); onDone?.();
      }}>{st === "busy" ? "Переводим…" : "Перевести"}</button>
      {st && st !== "busy" ? <small className="msg err">{st}</small> : null}
    </span>
  );
}

/** One click for the whole form: fills every empty language from the filled one. */
export function TranslateAll() {
  const [st, setSt] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <span className="tr-one">
      <button type="button" className="btn tr-btn" disabled={busy} onClick={async (e) => {
        const form = (e.currentTarget as HTMLElement).closest("form"); if (!form) return;
        const jobs: { f: Record<Lang, Field | undefined>; from: Lang }[] = [];
        form.querySelectorAll("[data-l3]").forEach((g) => {
          const f = fieldsOf(g), from = sourceOf(f);
          if (from && ORDER.some((l) => f[l] && !f[l]!.value.trim())) jobs.push({ f, from });
        });
        if (!jobs.length) { setSt("Все языки уже заполнены"); return; }
        setBusy(true); setSt("");
        const r = await translateTexts(jobs.map((j) => ({ text: j.f[j.from]!.value, from: j.from })));
        setBusy(false);
        if (!r.ok) { setSt(r.error); return; }
        jobs.forEach((j, i) => ORDER.forEach((l) => { const el = j.f[l]; if (el && !el.value.trim()) setVal(el, r.out[i][l]); }));
        setSt(`Переведено полей: ${jobs.length}. Проверьте и сохраните.`);
      }}>{busy ? "Переводим…" : "Заполнить переводы"}</button>
      {st ? <small className="msg">{st}</small> : null}
    </span>
  );
}
