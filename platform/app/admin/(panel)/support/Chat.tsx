"use client";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { sendSupport, setBlocked } from "./actions";
import { translateTexts } from "@/app/admin/translate-action";
import type { SUser, SMsg } from "@/lib/support";

const TZ = "Asia/Tashkent";
const time = (v: string) => new Intl.DateTimeFormat("ru-RU", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date(v));
const day = (v: string) => new Intl.DateTimeFormat("ru-RU", { timeZone: TZ, day: "numeric", month: "long" }).format(new Date(v));
const short = (v: string | null) => {
  if (!v) return "";
  const d = new Date(v), now = new Date();
  return d.toDateString() === now.toDateString() ? time(v) : new Intl.DateTimeFormat("ru-RU", { timeZone: TZ, day: "2-digit", month: "2-digit" }).format(d);
};
const nameOf = (u?: SUser) => (u ? u.first_name || (u.username ? "@" + u.username : String(u.chat_id)) : "");
const LANG: Record<string, string> = { ru: "русский", uz: "узбекский", en: "английский" };

export function SupportChat({ initialUsers, initialChat, initialMessages }: { initialUsers: SUser[]; initialChat: number | null; initialMessages: SMsg[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [chat, setChat] = useState<number | null>(initialChat);
  const [msgs, setMsgs] = useState<SMsg[]>(initialMessages);
  const [q, setQ] = useState("");
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [sending, startSend] = useTransition();
  const [trBusy, setTrBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const cur = users.find((u) => u.chat_id === chat);
  const lastId = msgs.length ? msgs[msgs.length - 1].id : 0;
  const lastIdRef = useRef(lastId); lastIdRef.current = lastId;

  // poll for new messages and dialog changes while the tab is visible
  useEffect(() => {
    let stop = false;
    const tick = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch(`/admin/support-feed?c=${chat ?? ""}&after=${lastIdRef.current}`, { cache: "no-store" });
        if (!r.ok || stop) return;
        const j = (await r.json()) as { users: SUser[]; messages: SMsg[] };
        setUsers(j.users);
        if (j.messages.length) setMsgs((m) => { const seen = new Set(m.map((x) => x.id)); return [...m, ...j.messages.filter((x) => !seen.has(x.id))]; });
      } catch { /* offline: try next tick */ }
    };
    const id = setInterval(tick, 4000);
    document.addEventListener("visibilitychange", tick);
    return () => { stop = true; clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, [chat]);

  useEffect(() => { const el = box.current; if (el && stick.current) el.scrollTop = el.scrollHeight; }, [msgs, chat]);

  const open = async (c: number) => {
    if (c === chat) return;
    setChat(c); setMsgs([]); setErr(""); stick.current = true;
    history.replaceState(null, "", `?c=${c}`);
    const r = await fetch(`/admin/support-feed?c=${c}&after=0`, { cache: "no-store" });
    if (r.ok) { const j = await r.json(); setMsgs(j.messages); setUsers(j.users); }
  };
  const send = () => {
    const t = text.trim(); if (!t || !chat || sending) return;
    setErr("");
    startSend(async () => {
      const r = await sendSupport(chat, t);
      if (!r.ok) { setErr(r.error); return; }
      setText(""); stick.current = true;
      setMsgs((m) => (m.some((x) => x.id === r.message.id) ? m : [...m, r.message]));
    });
  };
  const translate = async () => {
    const to = (cur?.locale ?? "ru") as "ru" | "uz" | "en"; const t = text.trim();
    if (!t || to === "ru") return;
    setTrBusy(true); setErr("");
    const r = await translateTexts([{ text: t, from: "ru" }]);
    setTrBusy(false);
    if (!r.ok) setErr(r.error); else setText(r.out[0][to] || t);
  };

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? users.filter((u) => `${u.first_name ?? ""} ${u.username ?? ""} ${u.last_text ?? ""}`.toLowerCase().includes(s)) : users;
  }, [users, q]);
  const waitingTotal = users.reduce((n, u) => n + (u.waiting ? 1 : 0), 0);

  return (
    <div className={`chat${chat ? " has-open" : ""}`}>
      <aside className="chat-list" aria-label="Диалоги">
        <div className="chat-list-head">
          <b>Диалоги</b>{waitingTotal ? <span className="badge new">{waitingTotal} ждут ответа</span> : null}
          <input className="in" type="search" placeholder="Поиск" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Поиск по диалогам" />
        </div>
        <ul>
          {list.length ? list.map((u) => (
            <li key={u.chat_id}>
              <button type="button" className={`chat-item${u.chat_id === chat ? " on" : ""}`} onClick={() => open(u.chat_id)} aria-current={u.chat_id === chat || undefined}>
                <span className="av" aria-hidden="true">{nameOf(u).replace("@", "").slice(0, 1).toUpperCase()}</span>
                <span className="mid"><b>{nameOf(u)}</b><small>{u.last_dir === "out" ? "Вы: " : ""}{u.last_text ?? "без текста"}</small></span>
                <span className="end"><small>{short(u.last_message_at)}</small>{u.waiting ? <span className="cnt">{u.waiting}</span> : null}</span>
              </button>
            </li>
          )) : <li className="empty small">{q ? "Ничего не нашлось" : "Пока никто не писал боту @finpulse_support_bot"}</li>}
        </ul>
      </aside>

      <section className="chat-main" aria-label="Переписка">
        {cur ? (
          <>
            <header className="chat-head">
              <button type="button" className="btn sm ghost chat-back" onClick={() => { setChat(null); history.replaceState(null, "", "?"); }}>←</button>
              <span className="av" aria-hidden="true">{nameOf(cur).replace("@", "").slice(0, 1).toUpperCase()}</span>
              <span className="mid"><b>{nameOf(cur)}</b><small>{cur.username ? <a href={`https://t.me/${cur.username}`} target="_blank" rel="noopener">@{cur.username}</a> : "Telegram"}{cur.locale ? ` · язык: ${LANG[cur.locale] ?? cur.locale}` : ""}</small></span>
              <button type="button" className={`btn sm ${cur.is_blocked ? "acc-o" : "ghost"}`} onClick={async () => { await setBlocked(cur.chat_id, !cur.is_blocked); setUsers((us) => us.map((u) => (u.chat_id === cur.chat_id ? { ...u, is_blocked: !u.is_blocked } : u))); }}>{cur.is_blocked ? "Разблокировать" : "Заблокировать"}</button>
            </header>
            <div className="chat-body" ref={box} onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80; }}>
              {msgs.map((m, i) => (
                <div key={m.id}>
                  {i === 0 || day(msgs[i - 1].created_at) !== day(m.created_at) ? <p className="chat-day">{day(m.created_at)}</p> : null}
                  <div className={`bubble ${m.direction}`}>
                    {m.direction === "out" && m.operator ? <small className="who">{m.operator}</small> : null}
                    <p>{m.text ?? <i className="muted">вложение или стикер, смотрите в Telegram</i>}</p>
                    <time dateTime={m.created_at}>{time(m.created_at)}</time>
                  </div>
                </div>
              ))}
              {!msgs.length ? <p className="empty">Сообщений нет</p> : null}
            </div>
            <form className="chat-compose" onSubmit={(e) => { e.preventDefault(); send(); }}>
              <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={cur.is_blocked ? "Клиент заблокирован" : "Ответ клиенту. Enter — отправить, Shift+Enter — новая строка"} disabled={cur.is_blocked} rows={1} maxLength={4000}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} aria-label="Сообщение" />
              <div className="chat-actions">
                {cur.locale && cur.locale !== "ru" ? <button type="button" className="btn sm ghost tr-btn" onClick={translate} disabled={trBusy || !text.trim()}>{trBusy ? "Переводим…" : `На ${LANG[cur.locale] ?? cur.locale}`}</button> : null}
                <button type="submit" className="btn pri" disabled={sending || !text.trim() || cur.is_blocked}>{sending ? "Отправляем…" : "Отправить"}</button>
              </div>
              {err ? <p className="msg err" role="alert">{err}</p> : null}
            </form>
          </>
        ) : <div className="empty chat-empty">Выберите диалог слева. Новые сообщения появляются сами, без обновления страницы.</div>}
      </section>
    </div>
  );
}
