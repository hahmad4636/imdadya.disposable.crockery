import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase admin client using SUPABASE_SERVICE_ROLE_KEY.
 * NEVER import this file in Client Components or expose the key to the browser.
 */
export function isServiceRoleConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return false;
  if (url.includes("YOUR_PROJECT_REF") || key.includes("YOUR_SUPABASE_SERVICE_ROLE_KEY")) {
    return false;
  }
  return true;
}

export function createAdminSupabaseClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey || serviceKey.includes("YOUR_SUPABASE_SERVICE_ROLE_KEY")) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is missing. Add it to your server .env (never commit it)."
    );
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
