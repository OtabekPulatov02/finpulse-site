import { getStaff, can } from "@/lib/auth";
import { supportUsers, supportMessages } from "@/lib/support";

// Polled by the support chat every few seconds: new messages in the open dialog plus the refreshed dialog list.
export async function GET(req: Request) {
  const me = await getStaff();
  if (!me || !can(me, "support")) return new Response("Forbidden", { status: 403 });
  const u = new URL(req.url);
  const c = Number(u.searchParams.get("c")), after = Number(u.searchParams.get("after")) || 0;
  const [users, messages] = await Promise.all([supportUsers(), Number.isSafeInteger(c) && c > 0 ? supportMessages(c, after) : Promise.resolve([])]);
  return Response.json({ users, messages }, { headers: { "Cache-Control": "no-store" } });
}
