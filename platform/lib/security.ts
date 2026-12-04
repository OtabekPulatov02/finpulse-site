import { SUPABASE_URL } from "@/lib/env";

export const nonce = () => Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("base64");

export function csp(n: string, opts: { dev?: boolean; frameSelf?: boolean } = {}) {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${n}' 'strict-dynamic'${opts.dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    `img-src 'self' data: blob: ${SUPABASE_URL}`,
    "font-src 'self' data: https://fonts.gstatic.com",
    `connect-src 'self' ${SUPABASE_URL}`,
    opts.frameSelf ? "frame-ancestors 'self'" : "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-src 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

export const BASE_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "X-Frame-Options": "DENY",
};
