import "server-only";
import { generateText } from "ai";

/** Machine translation through Vercel AI Gateway (auth: the deployment's OIDC token, no API key stored). */
export const LANGS = ["ru", "uz", "en"] as const;
export type Lang = (typeof LANGS)[number];
export type Tri = Record<Lang, string>;
const MODEL = process.env.FP_TRANSLATE_MODEL ?? "anthropic/claude-haiku-5.5";
const NAMES: Record<Lang, string> = { ru: "Russian", uz: "Uzbek (Latin script, use oʻ and gʻ with the ʻ letter, sentence case)", en: "English" };

const SYSTEM = `You translate website and admin copy for FinPulse, a Tashkent company doing accounting, data analytics, automation and fintech for businesses in Uzbekistan.
Rules: keep the meaning, tone and length close to the source; plain business language, no marketing filler.
Keep unchanged: numbers, prices, currency amounts, brand and product names (FinPulse, 1C, IT Park, IT Card, id.egov.uz, CRM, API), e-mail, URLs, phone numbers, and placeholders in braces like {n}.
Keep line breaks: the same number of lines in every language.
Tax terms: ОСН = UST (Uzbek) / general tax regime (English); УСН = SST / simplified tax regime; ИП = YaTT / sole proprietor; ГНИ = DSI / tax office; ПИНФЛ = JShShIR / PINFL.
Answer with JSON only: an array with one object per input item, in the same order, each {"ru": "...", "uz": "...", "en": "..."}; copy the source text unchanged into its own language.`;

export async function translateBatch(items: { text: string; from: Lang }[]): Promise<Tri[]> {
  const input = items.map((it, i) => ({ i, from: NAMES[it.from].split(" ")[0], text: it.text }));
  const { text } = await generateText({
    model: MODEL, system: SYSTEM, temperature: 0.2, maxOutputTokens: 4000,
    prompt: JSON.stringify(input),
    abortSignal: AbortSignal.timeout(25_000),
  });
  const json = text.slice(text.indexOf("["), text.lastIndexOf("]") + 1);
  const out = JSON.parse(json) as Partial<Tri>[];
  if (!Array.isArray(out) || out.length !== items.length) throw new Error("shape");
  return out.map((o, i) => {
    const r = {} as Tri;
    for (const l of LANGS) r[l] = l === items[i].from ? items[i].text : String(o[l] ?? "").trim();
    return r;
  });
}
