import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { mediaUrl } from "@/lib/upload";
import { LogoForm, type LRow } from "./Form";
import { deleteLogo } from "./actions";
import { Submit } from "@/components/Submit";
export const metadata: Metadata = { title: "Клиенты и партнёры" };
export default async function Clients() {
  await requireStaff("content");
  const sb = await supabaseServer();
  const { data } = await sb.from("client_logos").select("*").order("sort");
  return (
    <>
      <div><h1>Клиенты и партнёры</h1><p className="lede">Логотипы в блоке «Нам доверяют» на всех шаблонах. Пока нет ни логотипов, ни отзывов, блок скрыт.</p></div>
      {(data ?? []).map((l) => (
        <details className="sum" key={l.id}>
          <summary><img className="sum-thumb" src={mediaUrl(l.logo_path)} alt="" />{l.name}{l.is_published ? <span className="badge won">на сайте</span> : <span className="badge">черновик</span>}</summary>
          <div className="body"><LogoForm l={{ ...(l as LRow), logo_url: mediaUrl(l.logo_path) }} /><form action={deleteLogo} style={{ marginTop: 12 }}><input type="hidden" name="id" value={l.id} /><Submit className="btn dng sm" pendingText="Удаляем…">Удалить</Submit></form></div>
        </details>
      ))}
      <details className="sum" open={!data?.length}><summary>+ Новый клиент</summary><div className="body"><LogoForm l={{}} /></div></details>
    </>
  );
}
