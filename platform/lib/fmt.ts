export const STATUS: Record<string, string> = { new: "Новая", in_progress: "В работе", waiting: "Ждём клиента", won: "Успешно", lost: "Отказ", spam: "Спам" };
export const STATUSES = Object.keys(STATUS);
const TZ = "Asia/Tashkent";
export const dt = (v: string | null | undefined) => (v ? new Intl.DateTimeFormat("ru-RU", { timeZone: TZ, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(v)) : "—");
export const money = (n: number | null | undefined) => (n == null ? "" : Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " "));
export type L3 = { ru?: string; uz?: string; en?: string };
export const l3 = (v: unknown, lang: "ru" | "uz" | "en" = "ru") => (typeof v === "string" ? v : ((v as L3 | null)?.[lang] ?? ""));
