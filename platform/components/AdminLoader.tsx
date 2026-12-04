"use client";
import { useEffect, useRef } from "react";

// One fetch per tab: the animation JSON and lottie player are kept in memory between navigations.
const cache: Record<string, Promise<unknown>> = {};
const player = () => import("lottie-web/build/player/lottie_light").then((m) => m.default);

export function AdminLoader() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let an: { destroy(): void } | null = null, alive = true;
    const v = document.querySelector('[data-ui="dark"]') ? "light" : "dark";
    cache[v] ??= fetch(`/admin/loader-anim?v=${v}`).then((r) => r.json()).catch(() => null);
    Promise.all([cache[v], player()]).then(([data, lottie]) => {
      if (!alive || !ref.current || !data) return;
      const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      an = lottie.loadAnimation({ container: ref.current, renderer: "svg", loop: !rm, autoplay: !rm, animationData: data });
    });
    return () => { alive = false; an?.destroy(); };
  }, []);
  return (
    <div className="adm-loader" role="status" aria-live="polite" aria-label="Загрузка">
      <div ref={ref} className="adm-loader-anim" />
    </div>
  );
}

/** Warms the loader (JSON + player) after the first paint, so the first navigation already animates. */
export function LoaderWarm() {
  useEffect(() => {
    const go = () => {
      const v = document.querySelector('[data-ui="dark"]') ? "light" : "dark";
      cache[v] ??= fetch(`/admin/loader-anim?v=${v}`).then((r) => r.json()).catch(() => null);
      player();
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(go); else setTimeout(go, 800);
  }, []);
  return null;
}
