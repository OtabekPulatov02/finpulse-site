// TEMPORARY: one-off check that AI Gateway works from this deployment. Fixed input only. Remove after the check.
import { translateBatch } from "@/lib/translate";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (new URL(req.url).searchParams.get("k") !== "aa17ef59852fd42fd078109b") return new Response("Not found", { status: 404 });
  try {
    const out = await translateBatch([{ text: "Бухгалтерское сопровождение для ИП: отчёты, кадровый учёт и ответы на письма ГНИ.", from: "ru" }, { text: "Банк-клиент\nКадровый учёт\nОтчёты", from: "ru" }]);
    return Response.json({ ok: true, out });
  } catch (e) { return Response.json({ ok: false, error: String((e as Error).message).slice(0, 300) }, { status: 500 }); }
}
