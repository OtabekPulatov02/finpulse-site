import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_URL, SUPABASE_ANON, IDLE_MINUTES } from "@/lib/env";
import { csp, nonce, BASE_HEADERS } from "@/lib/security";

const PUBLIC_ADMIN = ["/admin/login", "/admin/setup"];
const IDLE_COOKIE = "fp_idle";

export async function proxy(req: NextRequest) {
  const n = nonce();
  const policy = csp(n, { dev: process.env.NODE_ENV !== "production" });
  const reqHeaders = new Headers(req.headers);
  reqHeaders.set("x-nonce", n);
  reqHeaders.set("Content-Security-Policy", policy);
  reqHeaders.set("x-path", req.nextUrl.pathname);
  reqHeaders.delete("x-fp-uid");

  let res = NextResponse.next({ request: { headers: reqHeaders } });
  const sb = createServerClient(SUPABASE_URL, SUPABASE_ANON, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: { headers: reqHeaders } });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await sb.auth.getUser();
  const mock = process.env.NODE_ENV === "development" && process.env.FP_DEV_MOCK === "1" && !process.env.VERCEL;
  const user = data.user ?? (mock ? ({ id: "mock" } as unknown as NonNullable<typeof data.user>) : null);
  const path = req.nextUrl.pathname;
  if (user) {
    // hand the verified user id to the app so pages skip a second auth round-trip; cookies refreshed above are carried over
    reqHeaders.set("x-fp-uid", user.id);
    const prev = res; res = NextResponse.next({ request: { headers: reqHeaders } });
    prev.cookies.getAll().forEach((c) => res.cookies.set(c));
  }
  const isPublic = PUBLIC_ADMIN.some((p) => path === p || path.startsWith(p + "/"));
  const now = Date.now();

  const redirect = (to: string, reason?: string) => {
    const url = req.nextUrl.clone(); url.pathname = to; url.search = reason ? `?r=${reason}` : "";
    const r = NextResponse.redirect(url);
    res.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  if (user && !isPublic) {
    const last = Number(req.cookies.get(IDLE_COOKIE)?.value ?? now);
    if (now - last > IDLE_MINUTES * 60_000) {
      await sb.auth.signOut();
      const r = redirect("/admin/login", "idle");
      r.cookies.delete(IDLE_COOKIE);
      return r;
    }
  }
  if (!user && !isPublic) return redirect("/admin/login");
  if (user && path === "/admin/login") return redirect("/admin");

  if (user) res.cookies.set(IDLE_COOKIE, String(now), { httpOnly: true, secure: true, sameSite: "lax", path: "/admin", maxAge: 60 * 60 * 12 });
  res.headers.set("Content-Security-Policy", policy);
  Object.entries(BASE_HEADERS).forEach(([k, v]) => res.headers.set(k, v));
  res.headers.set("Cache-Control", "private, no-store");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = { matcher: ["/admin/:path*"] };
