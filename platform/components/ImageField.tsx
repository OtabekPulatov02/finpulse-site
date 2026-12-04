"use client";
import { useState } from "react";
export function ImageField({ name, label, url, hint, round }: { name: string; label: string; url?: string; hint?: string; round?: boolean }) {
  const [preview, setPreview] = useState(url || "");
  const [drop, setDrop] = useState(false);
  return (
    <div className="f imgf">
      <span>{label}</span>
      <div className="row" style={{ alignItems: "center" }}>
        <div className={`imgf-prev${round ? " round" : ""}`}>{preview && !drop ? <img src={preview} alt="" /> : <span className="small muted">нет</span>}</div>
        <div className="grid" style={{ gap: 6 }}>
          <input className="in" type="file" name={name} accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setPreview(URL.createObjectURL(f)); setDrop(false); } }} />
          {url ? <label className="check small"><input type="checkbox" name={`${name}_remove`} checked={drop} onChange={(e) => setDrop(e.target.checked)} />Убрать картинку</label> : null}
          <small>{hint ?? "PNG, JPG, WebP или SVG до 2 МБ"}</small>
        </div>
      </div>
    </div>
  );
}
