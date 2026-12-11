"use client";
import { useState } from "react";
import { SITE_ICONS, ICON_NAMES } from "@/lib/site-icons";
/** Visual icon choice for site blocks; posts the key in a hidden field. */
export function IconPicker({ name, value }: { name: string; value: string }) {
  const [v, setV] = useState(value);
  return (
    <div className="icp" role="radiogroup" aria-label="Иконка">
      <input type="hidden" name={name} value={v} />
      {Object.entries(SITE_ICONS).map(([k, d]) => (
        <button key={k} type="button" role="radio" aria-checked={v === k} title={ICON_NAMES[k] ?? k} aria-label={ICON_NAMES[k] ?? k} className={v === k ? "on" : ""} onClick={() => setV(k)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
        </button>
      ))}
    </div>
  );
}
