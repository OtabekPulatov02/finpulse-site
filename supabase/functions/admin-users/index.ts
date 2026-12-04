// Staff account management. Login = login + password only (no e-mail links).
// Every call is server-to-server from the admin app; the caller's JWT decides what is allowed.
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const DOMAIN = "staff.finpulse.uz";
const ROLES = ["owner", "admin", "content_manager", "leads_manager", "support", "viewer"];
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json" } });
const LOGIN = /^[a-z0-9][a-z0-9._-]{2,31}$/;
const pwOk = (p: unknown) => typeof p === "string" && p.length >= 10 && p.length <= 128 && /[A-Za-zА-Яа-я]/.test(p) && /\d/.test(p);
const str = (v: unknown, n = 120) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const BAN = "876000h";

async function audit(actor: string | null, action: string, entity_id: string, diff: Record<string, unknown> = {}) {
  await sb.from("audit_log").insert({ actor, action, entity: "staff", entity_id, diff });
}

async function caller(req: Request) {
  const tok = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!tok) return null;
  const { data } = await sb.auth.getUser(tok);
  if (!data.user) return null;
  const { data: p } = await sb.from("profiles").select("id, role, is_active").eq("id", data.user.id).single();
  if (!p || !p.is_active) return null;
  return p as { id: string; role: string; is_active: boolean };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "json" }, 400); }
  const action = str(b.action, 20);

  // One-time owner setup, protected by a setup code shown only to the owner.
  if (action === "setup") {
    const code = str(b.code, 40).toUpperCase(), login = str(b.login, 32).toLowerCase(), password = b.password;
    if (!LOGIN.test(login)) return json({ error: "login" }, 422);
    if (!pwOk(password)) return json({ error: "password" }, 422);
    const { data: email } = await sb.rpc("owner_setup_claim", { p_hash: await sha(code) });
    if (!email) { await new Promise((r) => setTimeout(r, 800)); return json({ error: "code" }, 403); }
    let uid: string | undefined;
    const { data: list } = await sb.auth.admin.listUsers({ perPage: 200 });
    const existing = list?.users.find((u) => u.email?.toLowerCase() === String(email).toLowerCase());
    if (existing) {
      const { error } = await sb.auth.admin.updateUserById(existing.id, { password: password as string, email_confirm: true, ban_duration: "none" });
      if (error) { await sb.rpc("owner_setup_release"); return json({ error: "auth" }, 500); }
      uid = existing.id;
    } else {
      const { data, error } = await sb.auth.admin.createUser({ email: String(email), password: password as string, email_confirm: true, user_metadata: { login } });
      if (error || !data.user) { await sb.rpc("owner_setup_release"); return json({ error: "auth" }, 500); }
      uid = data.user.id;
    }
    await sb.from("profiles").upsert({ id: uid, role: "owner", is_active: true, login, full_name: str(b.full_name) || "Owner", must_change_password: false });
    await audit(uid!, "owner_setup", uid!);
    return json({ ok: true, email });
  }

  const me = await caller(req);
  if (!me) return json({ error: "auth" }, 401);
  const isOwner = me.role === "owner";
  if (!isOwner && me.role !== "admin") return json({ error: "forbidden" }, 403);

  if (action === "list") {
    const [{ data: profs }, { data: au }] = await Promise.all([
      sb.from("profiles").select("id, full_name, login, role, is_active, must_change_password, last_seen_at, created_at").order("created_at"),
      sb.auth.admin.listUsers({ perPage: 500 }),
    ]);
    const map = new Map((au?.users ?? []).map((u) => [u.id, u]));
    return json({ users: (profs ?? []).map((p) => ({ ...p, email: map.get(p.id)?.email ?? null, last_sign_in_at: map.get(p.id)?.last_sign_in_at ?? null })) });
  }

  if (action === "create") {
    const login = str(b.login, 32).toLowerCase(), role = str(b.role, 20), password = b.password;
    if (!LOGIN.test(login)) return json({ error: "login" }, 422);
    if (!ROLES.includes(role) || role === "owner") return json({ error: "role" }, 422);
    if (role === "admin" && !isOwner) return json({ error: "forbidden" }, 403);
    if (!pwOk(password)) return json({ error: "password" }, 422);
    const { data: dup } = await sb.from("profiles").select("id").ilike("login", login).maybeSingle();
    if (dup) return json({ error: "login_taken" }, 409);
    const { data, error } = await sb.auth.admin.createUser({ email: `${login}@${DOMAIN}`, password: password as string, email_confirm: true, user_metadata: { login } });
    if (error || !data.user) { const taken = !!error?.message?.toLowerCase().includes("already"); return json({ error: taken ? "login_taken" : "auth" }, taken ? 409 : 500); }
    await sb.from("profiles").upsert({ id: data.user.id, role, is_active: true, login, full_name: str(b.full_name) || login, must_change_password: true });
    await audit(me.id, "staff_create", data.user.id, { login, role });
    return json({ ok: true, id: data.user.id });
  }

  const id = str(b.id, 40);
  if (!/^[0-9a-f-]{36}$/.test(id)) return json({ error: "id" }, 422);
  const { data: target } = await sb.from("profiles").select("id, role, login").eq("id", id).single();
  if (!target) return json({ error: "not_found" }, 404);
  if ((target.role === "owner" || target.role === "admin") && !isOwner && id !== me.id) return json({ error: "forbidden" }, 403);
  if (id === me.id && action !== "reset_password") return json({ error: "self" }, 422);

  if (action === "reset_password") {
    if (!pwOk(b.password)) return json({ error: "password" }, 422);
    const { error } = await sb.auth.admin.updateUserById(id, { password: b.password as string });
    if (error) return json({ error: "auth" }, 500);
    if (id !== me.id) await sb.from("profiles").update({ must_change_password: true }).eq("id", id);
    await audit(me.id, "staff_reset_password", id);
    return json({ ok: true });
  }
  if (action === "update") {
    const patch: Record<string, unknown> = {};
    if (b.role !== undefined) {
      const role = str(b.role, 20);
      if (!ROLES.includes(role) || ((role === "owner" || role === "admin") && !isOwner)) return json({ error: "role" }, 422);
      patch.role = role;
    }
    if (b.full_name !== undefined) patch.full_name = str(b.full_name);
    if (b.is_active !== undefined) {
      patch.is_active = !!b.is_active;
      await sb.auth.admin.updateUserById(id, { ban_duration: b.is_active ? "none" : BAN });
    }
    await sb.from("profiles").update(patch).eq("id", id);
    await audit(me.id, "staff_update", id, patch);
    return json({ ok: true });
  }
  if (action === "delete") {
    if (!isOwner) return json({ error: "forbidden" }, 403);
    const { error } = await sb.auth.admin.deleteUser(id);
    if (error) return json({ error: "auth" }, 500);
    await audit(me.id, "staff_delete", id, { login: target.login });
    return json({ ok: true });
  }
  return json({ error: "action" }, 400);
});
