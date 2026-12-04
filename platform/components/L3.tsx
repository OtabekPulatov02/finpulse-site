import type { L3 } from "@/lib/fmt";
const LANG = [["ru", "RU"], ["uz", "UZ"], ["en", "EN"]] as const;
/** One text in three languages. Field names: `${name}.ru` etc. */
export function L3Field({ name, label, value, area, required, hint, max = 400 }: { name: string; label: string; value?: L3 | null; area?: boolean; required?: boolean; hint?: string; max?: number }) {
  return (
    <fieldset className="f" style={{ border: 0, padding: 0, margin: 0 }}>
      <legend style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, padding: 0 }}>{label}</legend>
      <div className="grid g3" style={{ gap: 8 }}>
        {LANG.map(([k, t]) => (
          <label key={k} className="f"><small>{t}</small>
            {area ? <textarea name={`${name}.${k}`} defaultValue={value?.[k] ?? ""} required={required && k === "ru"} maxLength={max * 4} /> : <input className="in" name={`${name}.${k}`} defaultValue={value?.[k] ?? ""} required={required && k === "ru"} maxLength={max} />}
          </label>
        ))}
      </div>
      {hint ? <small>{hint}</small> : null}
    </fieldset>
  );
}
