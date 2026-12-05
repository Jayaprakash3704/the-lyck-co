import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "./env";

/**
 * Anonymous public Supabase client without cookies().
 * Safe to call inside Next.js 16 `'use cache'` functions and `generateStaticParams`.
 */
export function createPublicSupabaseClient() {
  const { url, publishableKey, isConfigured } = getSupabasePublicConfig();

  if (!isConfigured || !url || !publishableKey) {
    return null;
  }

  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
