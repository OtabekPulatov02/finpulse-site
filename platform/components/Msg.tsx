"use client";
import { useEffect } from "react";
import type { FormState } from "@/app/admin/actions";

/** Inline status next to the button, plus a toast in the corner so a save is always noticed. */
export function Msg({ s }: { s: FormState }) {
  useEffect(() => { if (s && (s.message || s.error)) window.dispatchEvent(new CustomEvent("fp:toast", { detail: { ok: !s.error, text: s.error || s.message } })); }, [s]);
  if (!s) return <p className="msg" role="status" aria-live="polite" />;
  return <p className={`msg ${s.error ? "err" : "ok"}`}>{s.error ? "✕ " : "✓ "}{s.error || s.message}</p>;
}
