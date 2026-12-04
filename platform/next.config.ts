import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  outputFileTracingIncludes: { "/**": ["./themes/**", "./loaders/**"] },
  experimental: { serverActions: { bodySizeLimit: "3mb" }, agentUpgrade: false },
  async headers() {
    return [
      { source: "/assets/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }, { key: "X-Content-Type-Options", value: "nosniff" }] },
      { source: "/:path*", headers: [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] },
    ];
  },
};
export default config;
