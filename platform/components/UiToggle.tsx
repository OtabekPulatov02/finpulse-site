"use client";
import { useState } from "react";

type Ui = "light" | "dark";
/** Instant light/dark switch on the client: no server round-trip, a short cross-fade, choice kept in a cookie. */
export function UiToggle({ initial }: { initial: Ui }) {
  const [ui, setUi] = useState<Ui>(initial);
  const apply = (v: Ui) => {
    if (v === ui) return;
    const root = document.querySelector<HTMLElement>("[data-ui]");
    const run = () => { root?.setAttribute("data-ui", v); setUi(v); };
    document.cookie = `fp_ui=${v}; path=/admin; max-age=31536000; samesite=lax; secure`;
    const d = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (d.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) d.startViewTransition(run);
    else { root?.classList.add("ui-anim"); run(); setTimeout(() => root?.classList.remove("ui-anim"), 400); }
  };
  return (
    <div className="ui-toggle" role="group" aria-label="Оформление панели">
      <span className="ui-thumb" data-pos={ui} aria-hidden="true" />
      <button type="button" aria-pressed={ui === "light"} onClick={() => apply("light")}>Светлая</button>
      <button type="button" aria-pressed={ui === "dark"} onClick={() => apply("dark")}>Тёмная</button>
    </div>
  );
}
