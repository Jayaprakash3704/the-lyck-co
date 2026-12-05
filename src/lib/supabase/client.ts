import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "./env";

export function createBrowserSupabaseClient() {
  const { url, publishableKey, isConfigured } = getSupabasePublicConfig();

  if (!isConfigured || !url || !publishableKey) {
    throw new Error(
      "Supabase browser client is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local."
    );
  }

  return createBrowserClient(url, publishableKey);
}
