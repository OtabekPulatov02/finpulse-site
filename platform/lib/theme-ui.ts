/** How each site theme dresses the admin, so staff always see which design is live. */
export const THEME_UI: Record<string, { name: string; note: string; skin: string; paper: string; ink: string; accent: string; side: string; sideInk: string }> = {
  a: { name: "Кабинет", note: "Строго по брендбуку", skin: "a", paper: "#F4F6F9", ink: "#1C1E2A", accent: "#F8051F", side: "#1C1E2A", sideInk: "#F4F6F9" },
  b: { name: "Обсидиан", note: "Тёмный, поток данных", skin: "b", paper: "#14151E", ink: "#F4F6F9", accent: "#FF2B3F", side: "#0E0F16", sideInk: "#F4F6F9" },
  c: { name: "Атлас", note: "Журнальный, фото", skin: "c", paper: "#FFFFFF", ink: "#1C1E2A", accent: "#C8031A", side: "#FFFFFF", sideInk: "#1C1E2A" },
  d: { name: "Импульс", note: "Красное поле", skin: "d", paper: "#F4F6F9", ink: "#1C1E2A", accent: "#F8051F", side: "#F8051F", sideInk: "#FFFFFF" },
  e: { name: "Ведомость", note: "Таблица, живые расчёты", skin: "e", paper: "#FCFDFE", ink: "#1C1E2A", accent: "#C8031A", side: "#EEF1F5", sideInk: "#1C1E2A" },
  f: { name: "Пульс", note: "Кардиограмма, карточки", skin: "f", paper: "#FDFDFE", ink: "#1C1E2A", accent: "#F8051F", side: "#1C1E2A", sideInk: "#F4F6F9" },
  g: { name: "Кинетика", note: "Швейцарская сетка", skin: "g", paper: "#F4F6F9", ink: "#000000", accent: "#F8051F", side: "#000000", sideInk: "#FFFFFF" },
  h: { name: "Стекло", note: "Glass и бенто", skin: "h", paper: "#EEF1F6", ink: "#1C1E2A", accent: "#F8051F", side: "rgba(255,255,255,.55)", sideInk: "#1C1E2A" },
};
export const themeUi = (slug: string) => THEME_UI[slug] ?? THEME_UI.a;
