"use client";
import { useActionState } from "react";
import { saveString } from "./actions";
import type { FormState } from "@/app/admin/actions";
import { Submit } from "@/components/Submit";
import { Msg } from "@/components/Msg";
import { TranslateOne } from "@/components/Translate";

// Each row owns a <form> in the key cell; inputs in other cells join it through the form attribute (no forms inside <tr>).
export function Row({ r }: { r: { key: string; ru: string | null; uz: string | null; en: string | null } }) {
  const [s, act] = useActionState<FormState, FormData>(saveString, null);
  const fid = `f-${r.key}`;
  const long = (r.ru ?? "").length > 60;
  const F = (k: "ru" | "uz" | "en") => {
    const p = { name: k, form: fid, "data-lang": k, "data-l3-for": fid, defaultValue: r[k] ?? "", "aria-label": `${r.key}, ${k}`, style: !r[k] ? { borderColor: "var(--red)" } : undefined };
    return long ? <textarea {...p} rows={3} /> : <input className="in" {...p} />;
  };
  return (
    <tr>
      <td className="small muted" style={{ whiteSpace: "nowrap" }}><form id={fid} action={act}><input type="hidden" name="key" value={r.key} /></form>{r.key}</td>
      <td style={{ minWidth: 200 }}>{F("ru")}</td>
      <td style={{ minWidth: 200 }}>{F("uz")}</td>
      <td style={{ minWidth: 200 }}>{F("en")}</td>
      <td style={{ whiteSpace: "nowrap" }} data-l3-group={fid}><div className="grid" style={{ gap: 4, justifyItems: "start" }}><Submit className="btn sm" form={fid} pendingText="…">Сохранить</Submit><TranslateOne /></div><Msg s={s} /></td>
    </tr>
  );
}
