/** Line icons for the public site (24×24, stroke). Drawn on reveal by platform.css. Keys are stored in services.icon / page items. */
export const SITE_ICONS: Record<string, string> = {
  automation: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a8 8 0 0 0 0-6l-2 .5a6 6 0 0 0-1.4-1.4l.5-2a8 8 0 0 0-6 0l.5 2A6 6 0 0 0 9.6 9.5l-2-.5a8 8 0 0 0 0 6l2-.5a6 6 0 0 0 1.4 1.4l-.5 2a8 8 0 0 0 6 0l-.5-2a6 6 0 0 0 1.4-1.4z",
  analytics: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  accounting: "M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM8 6h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h2M14 19h2",
  ved: "M3 15l2 5h14l2-5M5 15V9h14v6M9 9V5h6v4M12 2v3",
  currency: "M4 8h13l-3-3M20 16H7l3 3M12 11v2",
  fintech: "M2 6h20v12H2zM2 10h20M6 15h4",
  startup: "M12 2c3 2 5 6 5 10l-2 4H9l-2-4c0-4 2-8 5-10zM12 9h.01M9 16l-3 4M15 16l3 4M10 20h4",
  registration: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M9 14l2 2 4-4",
  id: "M3 5h18v14H3zM8 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 16c.5-1.5 1.6-2 3-2s2.5.5 3 2M14 9h4M14 13h4",
  gov: "M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6",
  park: "M12 2l3 6h-6zM12 8v14M5 22h14M7 14h10",
  card: "M3 6h18v12H3zM3 10h18M7 15h3M16 15h1",
  doc: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5",
  bank: "M3 21h18M4 10h16M12 3l9 5H3zM6 10v8M10 10v8M14 10v8M18 10v8",
  team: "M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 20v-1a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
  wallet: "M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-4 2 4M17 13h.01",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4",
  target: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  chat: "M4 4h16v12H8l-4 4z",
  spark: "M12 2v6M12 16v6M2 12h6M16 12h6M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3",
};
export const ICON_KEYS = Object.keys(SITE_ICONS);
export const ICON_NAMES: Record<string, string> = {
  automation: "Шестерня", analytics: "График", accounting: "Калькулятор", ved: "Корабль (ВЭД)", currency: "Обмен валют", fintech: "Карта",
  startup: "Ракета", registration: "Документ с галочкой", id: "Удостоверение", gov: "Госучреждение", park: "IT Park", card: "Карточка",
  doc: "Документ", bank: "Банк", team: "Команда", mail: "Письмо", clock: "Часы", wallet: "Кошелёк", shield: "Щит", target: "Цель", chat: "Чат", spark: "Искра",
};
export const iconSvg = (key: string | null | undefined, cls = "fp-ic") => {
  const d = SITE_ICONS[key ?? ""] ?? SITE_ICONS.spark;
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="${d}"/></svg>`;
};
