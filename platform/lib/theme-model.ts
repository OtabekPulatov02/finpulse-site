import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "node-html-parser";
import { walkTexts, sectionsOf, ensureIds, type TextItem } from "@/lib/theme-texts";

const SECTION_NAMES: Record<string, string> = { header: "Шапка", footer: "Подвал", page: "Прочее", solutions: "Направления", relocation: "Регистрация бизнеса", process: "Как работаем", cases: "Кейсы", trust: "Клиенты и отзывы", contact: "Контакты и заявка", faq: "Частые вопросы", pricing: "Тарифы", calc: "Калькулятор", hero: "Первый экран" };
export const sectionName = (id: string, title?: string) => SECTION_NAMES[id] ?? (id === "insights" ? "Статьи" : title ?? id);

/** Texts and sections of a theme template, in page order. Same walk as the public renderer, so keys always match. */
export async function themeModel(slug: string) {
  const html = await readFile(path.join(process.cwd(), "themes", `${slug}.html`), "utf8");
  const root = parse(html, { comment: true, blockTextElements: { script: true, style: true, noscript: true } });
  ensureIds(root);
  const items: TextItem[] = [];
  const seen = new Set<string>();
  walkTexts(root, slug, (_el, it) => { if (!seen.has(it.key)) { seen.add(it.key); items.push(it); } });
  const sections = sectionsOf(root);
  // shared blocks are inserted before #contact by the renderer
  const ci = sections.findIndex((s) => s.id === "contact");
  const shared = [{ id: "pricing", title: "Тарифы" }, ...(sections.some((s) => s.id === "faq") ? [] : [{ id: "faq", title: "Частые вопросы" }])];
  if (ci >= 0) sections.splice(ci, 0, ...shared); else sections.push(...shared);
  return { items, sections };
}
