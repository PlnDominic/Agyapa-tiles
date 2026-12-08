import { createClient } from "@supabase/supabase-js";

/** Anonymous, cookie-free client for public data (sitemap, etc.). Respects row-level security. */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase is not configured");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
