"use client";
import { useEffect, useState } from "react";

type T = { id: number; ok: boolean; text: string };
let n = 0;
/** Corner notifications for saves and errors across the admin (listens to "fp:toast"). */
export function Toaster() {
  const [list, setList] = useState<T[]>([]);
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ ok: boolean; text: string }>).detail; const id = ++n;
      setList((l) => [...l.slice(-2), { id, ...d }]);
      setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), d.ok ? 3200 : 6000);
    };
    window.addEventListener("fp:toast", on);
    return () => window.removeEventListener("fp:toast", on);
  }, []);
  return (
    <div className="toasts" role="status" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className={`toast ${t.ok ? "ok" : "err"}`}>
          <span className="ti" aria-hidden="true">{t.ok ? "✓" : "!"}</span>
          <span>{t.text}</span>
          <button type="button" aria-label="Закрыть" onClick={() => setList((l) => l.filter((x) => x.id !== t.id))}>×</button>
        </div>
      ))}
    </div>
  );
}
