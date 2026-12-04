import type { FormState } from "@/app/admin/actions";
export function Msg({ s }: { s: FormState }) {
  if (!s) return <p className="msg" role="status" aria-live="polite" />;
  return <p className={`msg ${s.error ? "err" : "ok"}`} role={s.error ? "alert" : "status"} aria-live="polite">{s.error || s.message}</p>;
}
