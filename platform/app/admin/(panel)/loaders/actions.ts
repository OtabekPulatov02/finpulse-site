"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { str, SLUG, publish } from "@/lib/form";
import type { FormState } from "@/app/admin/actions";

const MAX = 1_000_000;
async function readLottie(f: FormDataEntryValue | null): Promise<{ ok: true; json: Record<string, unknown> | null } | { ok: false; error: string }> {
  if (!f || typeof f === "string" || f.size === 0) return { ok: true, json: null };
  if (f.size > MAX) return { ok: false, error: "Файл больше 1 МБ. Упростите анимацию или уберите растровые картинки." };
  let j: Record<string, unknown>;
  try { j = JSON.parse(await f.text()); } catch { return { ok: false, error: "Это не JSON. Экспортируйте анимацию из After Effects (Bodymovin) или LottieFiles как .json." }; }
  const okShape = typeof j === "object" && j && typeof j.v === "string" && typeof j.fr === "number" && typeof j.op === "number" && typeof j.w === "number" && typeof j.h === "number" && Array.isArray(j.layers);
  if (!okShape) return { ok: false, error: "Файл не похож на Lottie: нет полей v, fr, op, w, h или layers." };
  if (JSON.stringify(j).includes("\"e\":1") && Array.isArray(j.assets) && (j.assets as { p?: string }[]).some((a) => typeof a.p === "string" && a.p.startsWith("data:") && a.p.length > 200_000))
    return { ok: false, error: "В анимации тяжёлые встроенные картинки. Нужна векторная анимация." };
  return { ok: true, json: j };
}

export async function uploadLoader(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff("content");
  const name = str(fd, "name", 60), slug = str(fd, "slug", 40).toLowerCase();
  if (!name) return { error: "Дайте загрузчику название." };
  if (!SLUG.test(slug) || ["silk", "bars"].includes(slug)) return { error: "Код: латиница, цифры, дефис; silk и bars заняты встроенными." };
  const dark = await readLottie(fd.get("dark")), light = await readLottie(fd.get("light"));
  if (!dark.ok) return { error: dark.error }; if (!light.ok) return { error: light.error };
  if (!dark.json && !light.json) return { error: "Загрузите хотя бы один файл .json." };
  const sb = await supabaseServer();
  const { error } = await sb.from("loaders").upsert({ slug, name, lottie_dark: dark.json ?? light.json, lottie_light: light.json ?? dark.json, is_enabled: true });
  if (error) return { error: "Не удалось сохранить." };
  revalidatePath("/admin/loaders");
  return { ok: true, message: "Загрузчик добавлен. Выберите его активным, чтобы показать на сайте." };
}

export async function saveLoaderSettings(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireStaff("site");
  const slug = str(fd, "active_loader", 40), mode = str(fd, "loader_mode", 6);
  if (!["full", "short", "off"].includes(mode)) return { error: "Неизвестный режим." };
  const sb = await supabaseServer();
  const { data } = await sb.from("loaders").select("slug").eq("slug", slug).maybeSingle();
  if (!data) return { error: "Такого загрузчика нет." };
  const { error } = await sb.from("site_settings").update({ active_loader: slug, loader_mode: mode, updated_by: me.id }).eq("id", 1);
  if (error) return { error: "Не удалось сохранить." };
  publish(); revalidatePath("/admin/loaders");
  return { ok: true, message: "Готово. Сайт уже с новым загрузчиком." };
}

export async function deleteLoader(fd: FormData) {
  await requireStaff("content");
  const slug = str(fd, "slug", 40); if (!SLUG.test(slug) || ["silk", "bars"].includes(slug)) return;
  const sb = await supabaseServer();
  const { data: st } = await sb.from("site_settings").select("active_loader").eq("id", 1).single();
  if (st?.active_loader === slug) return;
  await sb.from("loaders").delete().eq("slug", slug);
  revalidatePath("/admin/loaders");
}
