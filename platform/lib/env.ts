export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://reroycnsoqqxxjpeljlw.supabase.co";
// Public anon key (safe to ship: RLS guards all data). Env var overrides.
export const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJlcm95Y25zb3FxeHhqcGVsamx3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzNjg4MjYsImV4cCI6MjExMTk0NDgyNn0.zpKq-jIdME5wQv9tVBBiXuTYLhJRoEsyULLHwdhwPwQ";
export const STAFF_DOMAIN = "staff.finpulse.uz";
export const LEAD_URL = `${SUPABASE_URL}/functions/v1/submit-lead`;
export const IDLE_MINUTES = 30;
