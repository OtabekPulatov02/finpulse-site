import "server-only";
import { revalidateTag } from "next/cache";
export const str = (fd: FormData, k: string, n = 400) => { const v = fd.get(k); return typeof v === "string" ? v.trim().slice(0, n) : ""; };
export const l3 = (fd: FormData, k: string, n = 400) => ({ ru: str(fd, `${k}.ru`, n), uz: str(fd, `${k}.uz`, n), en: str(fd, `${k}.en`, n) });
export const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
export const num = (fd: FormData, k: string) => { const v = str(fd, k, 30).replace(/[\s  ]/g, "").replace(",", "."); if (!v) return null; const n = Number(v); return Number.isFinite(n) && n >= 0 && n < 1e13 ? Math.round(n) : null; };
export const int = (fd: FormData, k: string, d = 0) => { const n = parseInt(str(fd, k, 6), 10); return Number.isFinite(n) ? Math.max(-9999, Math.min(9999, n)) : d; };
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const SLUG = /^[a-z0-9][a-z0-9-]{1,48}$/;
/** Public site data cache: drop immediately so the next visitor sees the change. */
export const publish = () => revalidateTag("site", { expire: 0 });
