"use client";
import { useEffect, useRef, useState } from "react";
export function LottiePreview({ data, bg }: { data: unknown; bg: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    let an: { destroy(): void } | null = null, alive = true;
    if (!data || !ref.current) return;
    import("lottie-web/build/player/lottie_light").then((m) => {
      if (!alive || !ref.current) return;
      an = m.default.loadAnimation({ container: ref.current, renderer: "svg", loop: false, autoplay: !matchMedia("(prefers-reduced-motion: reduce)").matches, animationData: data });
    });
    return () => { alive = false; an?.destroy(); };
  }, [data, n]);
  return (
    <div className="grid" style={{ gap: 8 }}>
      <div className="lottie-box" style={{ background: bg }}><div ref={ref} key={n} /></div>
      <button type="button" className="btn sm" onClick={() => setN((x) => x + 1)} disabled={!data}>Проиграть ещё раз</button>
    </div>
  );
}
