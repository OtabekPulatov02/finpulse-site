import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "node-html-parser";
import { walkTexts, sectionsOf, ensureIds, type TextItem } from "@/lib/theme-texts";

const SECTION_NAMES: Record<string, string> = { header: "Шапка", footer: "Подвал", page: "Прочее", solutions: "Услуги", relocation: "Регистрация бизнеса", process: "Как работаем", cases: "Кейсы", trust: "Клиенты и отзывы", contact: "Контакты и заявка", faq: "Частые вопросы", pricing: "Тарифы", calc: "Калькулятор", hero: "Первый экран" };
export const sectionName = (id: string, title?: string) => SECTION_NAMES[id] ?? (id === "insights" ? "Статьи" : title ?? id);

/** Texts and sections of a theme template, in page order. Same walk as the public renderer, so keys always match. */
export async function themeModel(slug: string) {
  const html = await readFile(path.join(process.cwd(), "themes", `${slug}.html`), "utf8");
  const root = parse(html, { comment: true, blockTextElements: { script: true, style: true, noscript: true } });
  ensureIds(root);
  const items: TextItem[] = [];
  const seen = new Set<string>();
  // blocks that are fed from the admin (cases, trust, faq) are not edited line by line
  walkTexts(root, slug, (_el, it) => { if (!seen.has(it.key) && !["cases", "trust", "faq", "solutions", "relocation", "insights"].includes(it.section)) { seen.add(it.key); items.push(it); } });
  const sections = sectionsOf(root);
  // shared blocks are inserted before #contact by the renderer
  const ci = sections.findIndex((s) => s.id === "contact");
  const shared = [...(sections.some((s) => s.id === "cases") ? [] : [{ id: "cases", title: "Кейсы" }]), ...(sections.some((s) => s.id === "trust") ? [] : [{ id: "trust", title: "Клиенты и отзывы" }]), ...(sections.some((s) => s.id === "faq") ? [] : [{ id: "faq", title: "Частые вопросы" }])];
  const ins = sections.findIndex((s) => s.id === "insights"); if (ins >= 0) sections.splice(ins, 1);
  if (ci >= 0) sections.splice(ci, 0, ...shared); else sections.push(...shared);
  return { items, sections };
}
