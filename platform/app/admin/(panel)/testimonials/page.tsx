import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { l3 } from "@/lib/fmt";
import { mediaUrl } from "@/lib/upload";
import { TestimonialForm, type TRow } from "./Form";
import { deleteTestimonial } from "./actions";
import { Submit } from "@/components/Submit";
export const metadata: Metadata = { title: "Отзывы" };
export default async function Testimonials() {
  await requireStaff("content");
  const sb = await supabaseServer();
  const { data } = await sb.from("testimonials").select("*").order("sort");
  return (
    <>
      <div><h1>Отзывы клиентов</h1><p className="lede">Показываются в блоке «Нам доверяют» во всех шаблонах. Публикуются только с согласием клиента.</p></div>
      {(data ?? []).map((t) => (
        <details className="sum" key={t.id}>
          <summary>{t.avatar_path ? <img className="sum-thumb" style={{ borderRadius: "50%", width: 30 }} src={mediaUrl(t.avatar_path)} alt="" /> : null}{t.author}<span className="small muted">{t.company}</span>{t.is_published ? <span className="badge won">на сайте</span> : <span className="badge">черновик</span>}</summary>
          <div className="body"><TestimonialForm t={{ ...(t as TRow), avatar_url: mediaUrl(t.avatar_path) }} /><form action={deleteTestimonial} style={{ marginTop: 12 }}><input type="hidden" name="id" value={t.id} /><Submit className="btn dng sm" pendingText="Удаляем…">Удалить отзыв</Submit></form></div>
        </details>
      ))}
      <details className="sum" open={!data?.length}><summary>+ Новый отзыв</summary><div className="body"><TestimonialForm t={{}} /></div></details>
    </>
  );
}
