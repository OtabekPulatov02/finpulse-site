import { getStaff, can } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { STATUS, STATUSES } from "@/lib/fmt";

// CSV export of leads for staff with lead access. Cells are neutralised against spreadsheet formula injection.
const cell = (v: unknown) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
export async function GET(req: Request) {
  const me = await getStaff();
  if (!me || !can(me, "leads")) return new Response("Forbidden", { status: 403 });
  const u = new URL(req.url);
  const status = STATUSES.includes(u.searchParams.get("status") ?? "") ? u.searchParams.get("status")! : "";
  const q = (u.searchParams.get("q") ?? "").replace(/[,()%*\\]/g, " ").trim().slice(0, 60);
  const sb = await supabaseServer();
  let query = sb.from("leads").select("number, created_at, status, name, phone, email, company, service, message, theme, locale, page, utm").order("created_at", { ascending: false }).limit(5000);
  if (status) query = query.eq("status", status);
  if (q) query = query.or(`name.ilike.%${q}%,phone.ilike.%${q}%,company.ilike.%${q}%,email.ilike.%${q}%`);
  const { data } = await query;
  const head = ["Номер", "Дата", "Статус", "Имя", "Телефон", "E-mail", "Компания", "Услуга", "Задача", "Шаблон", "Язык", "Страница", "UTM"];
  const rows = (data ?? []).map((l) => [l.number, l.created_at, STATUS[l.status] ?? l.status, l.name, l.phone, l.email, l.company, l.service, l.message, l.theme, l.locale, l.page, JSON.stringify(l.utm ?? {})].map(cell).join(";"));
  const body = "﻿" + [head.map(cell).join(";"), ...rows].join("\r\n");
  return new Response(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="finpulse-leads-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" } });
}
