import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { supportUsers, supportMessages } from "@/lib/support";
import { SupportChat } from "./Chat";
export const metadata: Metadata = { title: "Поддержка" };
export default async function Support({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  await requireStaff("support");
  const { c } = await searchParams;
  const users = await supportUsers();
  const chat = c && /^\d{1,20}$/.test(c) ? Number(c) : null;
  const messages = chat ? await supportMessages(chat) : [];
  return (
    <>
      <div><h1>Поддержка</h1><p className="lede">Переписка с клиентами из Telegram-бота. Ответ отсюда уходит клиенту в Telegram и дублируется в группу поддержки.</p></div>
      <SupportChat initialUsers={users} initialChat={chat} initialMessages={messages} />
    </>
  );
}
