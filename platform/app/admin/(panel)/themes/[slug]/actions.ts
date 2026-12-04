"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { str, publish } from "@/lib/form";
import type { FormState } from "@/app/admin/actions";

const SLUGS = ["a", "b", "c", "d", "e", "f", "g", "h"];
type Layout = { order?: string[]; hidden?: string[] };

async function layoutUpdate(slug: string, fn: (l: Layout) => Layout) {
  const sb = await supabaseServer();
  const { data } = await sb.from("themes").select("settings").eq("slug", slug).single();
  const settings = (data?.settings ?? {}) as Record<string, unknown>;
  const layout = fn({ ...((settings.layout as Layout) ?? {}) });
  await sb.from("themes").update({ settings: { ...settings, layout } }).eq("slug", slug);
  publish(); revalidatePath(`/admin/themes/${slug}`);
}

export async function sectionAction(fd: FormData) {
  await requireStaff("content");
  const slug = str(fd, "slug", 2), id = str(fd, "id", 40), op = str(fd, "op", 10);
  const all = str(fd, "all", 2000).split(",").filter((x) => /^[\w-]{1,40}$/.test(x));
  if (!SLUGS.includes(slug) || !/^[\w-]{1,40}$/.test(id)) return;
  await layoutUpdate(slug, (l) => {
    if (op === "toggle") { const h = new Set(l.hidden ?? []); h.has(id) ? h.delete(id) : h.add(id); return { ...l, hidden: [...h] }; }
    if (op === "up" || op === "down") {
      const order = all.slice(); const i = order.indexOf(id), j = op === "up" ? i - 1 : i + 1;
      if (i < 0 || j < 0 || j >= order.length) return l;
      [order[i], order[j]] = [order[j], order[i]]; return { ...l, order };
    }
    if (op === "reset") return {};
    return l;
  });
}

export async function saveLine(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireStaff("content");
  const slug = str(fd, "slug", 2), key = str(fd, "key", 40), original = str(fd, "original", 4000);
  if (!SLUGS.includes(slug) || !new RegExp(`^x\\.${slug}\\.[0-9a-f]{10}$`).test(key)) return { error: "Неверная строка." };
  const ru = str(fd, "ru", 4000), uz = str(fd, "uz", 4000), en = str(fd, "en", 4000);
  const sb = await supabaseServer();
  const same = (!ru || ru === original) && !uz && !en;
  const { error } = same
    ? await sb.from("translations").delete().eq("key", key)
    : await sb.from("translations").upsert({ key, ru: ru === original ? "" : ru, uz, en, context: `x.${slug}`, updated_by: me.id });
  if (error) return { error: "Не сохранилось." };
  publish();
  return { ok: true, message: same ? "Возвращён текст шаблона" : "Сохранено" };
}
