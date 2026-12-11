import { createHash } from "node:crypto";
import { parse, type HTMLElement, type Node } from "node-html-parser";

/** Every leaf text in a theme gets a stable key derived from its original wording, so any line can be overridden from the admin. */
export type TextItem = { key: string; text: string; section: string; tag: string };
const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "TEMPLATE", "TITLE", "HEAD"]);
const HAS_LETTER = /[A-Za-zА-Яа-яЁёЎўҚқҒғҲҳ0-9]/;

export const textKey = (slug: string, text: string) => `x.${slug}.${createHash("sha1").update(text).digest("hex").slice(0, 10)}`;

function sectionOf(el: HTMLElement): string {
  let p: HTMLElement | null = el;
  while (p) {
    const tag = p.tagName;
    if (tag === "SECTION" && p.getAttribute("id")) return p.getAttribute("id")!;
    if (tag === "HEADER" && p.hasAttribute("data-hdr")) return "header";
    if (tag === "FOOTER") return "footer";
    p = p.parentNode as HTMLElement | null;
  }
  return "page";
}

/** Walks text leaves (elements with text and no element children) that are not already translation-keyed. */
export function walkTexts(root: HTMLElement, slug: string, cb: (el: HTMLElement, item: TextItem) => void) {
  const visit = (el: HTMLElement) => {
    if (!el.tagName) return;
    if (el.tagName === "SVG" || el.tagName === "svg") {
      // diagram labels drawn in SVG are text too
      if (el.getAttribute("aria-hidden") === "true") return;
      el.querySelectorAll("text, tspan").forEach((t) => {
        if (t.querySelector("tspan") || t.getAttribute("data-i18n")) return;
        const text = t.text.replace(/\s+/g, " ").trim();
        if (text.length < 2 || !/[А-Яа-яЁё]/.test(text)) return;
        cb(t, { key: textKey(slug, text), text, section: sectionOf(t), tag: "text" });
      });
      return;
    }
    if (SKIP.has(el.tagName)) return;
    if (el.classList?.contains("dz2") || el.getAttribute?.("aria-hidden") === "true" || el.id === "fp-loader") return;
    const kids = el.childNodes.filter((n: Node) => n.nodeType === 1) as HTMLElement[];
    if (!kids.length) {
      if (el.getAttribute("data-i18n")) return;
      const text = el.text.replace(/\s+/g, " ").trim();
      if (text.length < 2 || !HAS_LETTER.test(text) || el.tagName === "BODY") return;
      // contacts are edited on the Contacts page, not as theme text
      const href = el.getAttribute("href") ?? (el.parentNode as HTMLElement)?.getAttribute?.("href") ?? "";
      if (/^(tel:|mailto:)/.test(href) || /\[(Telegram|@username)\]|Ниёзбек|^\+998[\d ]+$|@finpulse\.uz$/.test(text)) return;
      cb(el, { key: textKey(slug, text), text, section: sectionOf(el), tag: el.tagName.toLowerCase() });
      return;
    }
    // loose words next to child elements ("<a><small>01</small>Финтех</a>") get their own span so they can be keyed too
    if (!el.getAttribute("data-i18n") && el.tagName !== "BODY" && el.tagName !== "HTML") {
      el.childNodes.filter((n: Node) => n.nodeType === 3).forEach((t: Node) => {
        const text = t.text.replace(/\s+/g, " ").trim();
        if (text.length < 2 || !/[A-Za-zА-Яа-яЁё]/.test(text) || /Ниёзбек|^\+998|@finpulse\.uz|\[(Telegram|@username)\]/.test(text)) return;
        const span = parse(`<span>${t.rawText.trim()}</span>`).firstChild as HTMLElement;
        const raw = t.rawText;
        const lead = /^\s/.test(raw) ? " " : "", tail = /\s$/.test(raw) ? " " : "";
        const wrap = parse(`${lead}<span></span>${tail}`);
        const holder = wrap.querySelector("span")!;
        holder.set_content(span.innerHTML);
        el.exchangeChild(t, holder);
        if (lead) holder.insertAdjacentHTML("beforebegin", " ");
        if (tail) holder.insertAdjacentHTML("afterend", " ");
        cb(holder, { key: textKey(slug, text), text, section: sectionOf(el), tag: "span" });
      });
    }
    kids.forEach(visit);
  };
  visit(root.querySelector("body") ?? root);
}

/** Gives every direct section of <main> an id (hero first), so blocks can be addressed. Deterministic per template. */
export function ensureIds(root: HTMLElement) {
  const main = root.querySelector("main");
  if (!main) return;
  (main.childNodes.filter((n: Node) => n.nodeType === 1) as HTMLElement[]).filter((e) => e.tagName === "SECTION").forEach((s, i) => {
    if (!s.getAttribute("id")) s.setAttribute("id", i === 0 ? "hero" : `block-${i + 1}`);
  });
}

export type Layout = { order?: string[]; hidden?: string[] };
/** Reorders and hides the direct sections of <main> according to the theme layout. */
export function applyLayout(root: HTMLElement, layout: Layout | undefined) {
  const main = root.querySelector("main");
  if (!main || !layout) return;
  const secs = (main.childNodes.filter((n: Node) => n.nodeType === 1) as HTMLElement[]).filter((e) => e.tagName === "SECTION" && e.getAttribute("id"));
  const byId = new Map(secs.map((s) => [s.getAttribute("id")!, s]));
  const hidden = new Set(layout.hidden ?? []);
  hidden.forEach((id) => byId.get(id)?.remove());
  if (layout.order?.length) {
    const ordered = [...layout.order.filter((id) => byId.has(id) && !hidden.has(id)), ...secs.map((s) => s.getAttribute("id")!).filter((id) => !hidden.has(id) && !layout.order!.includes(id))];
    ordered.forEach((id) => { const s = byId.get(id)!; s.remove(); main.appendChild(s); });
  }
}

export function sectionsOf(root: HTMLElement) {
  const main = root.querySelector("main");
  if (!main) return [] as { id: string; title: string }[];
  return (main.childNodes.filter((n: Node) => n.nodeType === 1) as HTMLElement[])
    .filter((e) => e.tagName === "SECTION" && e.getAttribute("id"))
    .map((s) => ({ id: s.getAttribute("id")!, title: (s.querySelector("h1, h2")?.text ?? s.getAttribute("id")!).replace(/\s+/g, " ").trim() }));
}
