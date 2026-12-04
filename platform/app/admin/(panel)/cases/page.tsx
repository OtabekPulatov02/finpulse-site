import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { l3 } from "@/lib/fmt";
import { mediaUrl } from "@/lib/upload";
import { CaseForm, type CaseRow } from "./CaseForm";
import { deleteCase } from "./actions";
import { Submit } from "@/components/Submit";
export const metadata: Metadata = { title: "Проекты" };
export default async function Cases() {
  await requireStaff("content");
  const sb = await supabaseServer();
  const [{ data }, { data: sv }] = await Promise.all([sb.from("cases").select("*").order("sort"), sb.from("services").select("slug, title").eq("category", "main").order("sort")]);
  const services = (sv ?? []).map((s) => [s.slug, l3(s.title)] as [string, string]);
  return (
    <>
      <div><h1>Проекты и кейсы</h1><p className="lede">Общий блок «Кейсы» для всех шаблонов. Пока нет опубликованных кейсов, блок на сайте скрыт.</p></div>
      {(data ?? []).map((c) => (
        <details className="sum" key={c.id}>
          <summary>{c.image_path ? <img className="sum-thumb" src={mediaUrl(c.image_path)} alt="" /> : null}{l3(c.title)}<span className="small muted">{l3(c.client)}</span>{c.is_published ? <span className="badge won">на сайте</span> : <span className="badge">черновик</span>}</summary>
          <div className="body"><CaseForm c={{ ...(c as CaseRow), image_url: mediaUrl(c.image_path) }} services={services} /><form action={deleteCase} style={{ marginTop: 12 }}><input type="hidden" name="id" value={c.id} /><Submit className="btn dng sm" pendingText="Удаляем…">Удалить кейс</Submit></form></div>
        </details>
      ))}
      <details className="sum" open={!data?.length}><summary>+ Новый кейс</summary><div className="body"><CaseForm c={{}} services={services} /></div></details>
    </>
  );
}
