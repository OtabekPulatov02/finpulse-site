"use server";
import { requireStaff, can } from "@/lib/auth";
import { translateBatch, LANGS, type Lang, type Tri } from "@/lib/translate";

// simple per-user throttle inside one server instance
const hits = new Map<string, number[]>();
const LIMIT = 40, WINDOW = 60_000;

export async function translateTexts(items: { text: string; from: string }[]): Promise<{ ok: true; out: Tri[] } | { ok: false; error: string }> {
  const me = await requireStaff();
  if (!can(me, "content") && !can(me, "support")) return { ok: false, error: "Нет прав на перевод." };
  const now = Date.now(), h = (hits.get(me.id) ?? []).filter((t) => now - t < WINDOW);
  if (h.length >= LIMIT) return { ok: false, error: "Слишком много переводов подряд. Подождите минуту." };
  hits.set(me.id, [...h, now]);
  const clean = (Array.isArray(items) ? items : []).slice(0, 40).map((it) => ({
    text: String(it?.text ?? "").slice(0, 4000).trim(),
    from: (LANGS.includes(it?.from as Lang) ? it.from : "ru") as Lang,
  })).filter((it) => it.text);
  if (!clean.length) return { ok: false, error: "Нечего переводить: заполните хотя бы один язык." };
  if (clean.reduce((n, it) => n + it.text.length, 0) > 20_000) return { ok: false, error: "Слишком много текста за раз." };
  try {
    return { ok: true, out: await translateBatch(clean) };
  } catch (e) {
    const msg = String((e as Error)?.message ?? "");
    if (/credit card|add a credit/i.test(msg)) return { ok: false, error: "Переводчик ещё не подключён: нужен ключ Gemini или карта в Vercel AI Gateway." };
    return { ok: false, error: /credit|quota|429|402|insufficient/i.test(msg) ? "Лимит переводчика исчерпан, попробуйте позже." : "Переводчик не ответил. Попробуйте ещё раз." };
  }
}
