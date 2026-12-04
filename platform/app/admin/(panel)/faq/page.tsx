import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { l3 } from "@/lib/fmt";
import { FaqForm } from "./FaqForm";
import { deleteFaq } from "./actions";
import { Submit } from "@/components/Submit";
export const metadata: Metadata = { title: "Вопросы" };
export default async function Faq() {
  await requireStaff("content");
  const sb = await supabaseServer();
  const { data } = await sb.from("faqs").select("*").order("sort");
  return (
    <>
      <div><h1 style={{ fontSize: 28 }}>Частые вопросы</h1><p className="lede">Блок вопросов перед контактами, общий для всех шаблонов. Отключается в настройках шаблона.</p></div>
      {(data ?? []).map((f) => (
        <details className="sum" key={f.id}>
          <summary>{l3(f.question)}{!f.is_visible ? <span className="badge">скрыт</span> : null}</summary>
          <div className="body"><FaqForm f={f} /><form action={deleteFaq} style={{ marginTop: 12 }}><input type="hidden" name="id" value={f.id} /><Submit className="btn dng sm" pendingText="Удаляем…">Удалить</Submit></form></div>
        </details>
      ))}
      <details className="sum"><summary>+ Новый вопрос</summary><div className="body"><FaqForm f={{}} /></div></details>
    </>
  );
}
