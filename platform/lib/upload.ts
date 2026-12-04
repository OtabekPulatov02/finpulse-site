import "server-only";
import { supabaseServer } from "@/lib/supabase/server";
import { SUPABASE_URL } from "@/lib/env";

const TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/svg+xml": "svg" };
const MAX = 2_000_000;
// SVG is served from the storage domain; refuse anything that could run script when opened directly
const UNSAFE_SVG = /<script|<foreignObject|<iframe|<embed|<object|\son[a-z]+\s*=|javascript:|<!ENTITY|xlink:href\s*=\s*["']?(?!#|data:image)/i;

export const mediaUrl = (path: string | null | undefined) => (path ? `${SUPABASE_URL}/storage/v1/object/public/media/${path}` : "");

/** Uploads one image to the public media bucket under `folder/`. Returns the storage path, null when no file, or an error text. */
export async function uploadImage(f: FormDataEntryValue | null, folder: string): Promise<{ path: string | null } | { error: string }> {
  if (!f || typeof f === "string" || f.size === 0) return { path: null };
  const ext = TYPES[f.type];
  if (!ext) return { error: "Подходят PNG, JPG, WebP или SVG." };
  if (f.size > MAX) return { error: "Файл больше 2 МБ. Сожмите картинку." };
  const buf = new Uint8Array(await f.arrayBuffer());
  if (ext === "svg" && UNSAFE_SVG.test(new TextDecoder().decode(buf))) return { error: "В SVG есть скрипты или внешние ссылки. Экспортируйте чистый SVG." };
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const sb = await supabaseServer();
  const { error } = await sb.storage.from("media").upload(path, buf, { contentType: f.type, cacheControl: "31536000", upsert: false });
  return error ? { error: "Не удалось загрузить файл." } : { path };
}

export async function removeImage(path: string | null | undefined) {
  if (!path) return;
  const sb = await supabaseServer();
  await sb.storage.from("media").remove([path]);
}
