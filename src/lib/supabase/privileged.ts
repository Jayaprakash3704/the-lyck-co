import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "./env";

/**
 * Restricted server-only privileged Supabase client using SUPABASE_SECRET_KEY.
 * ONLY use for validated public submissions (enquiries / job applications)
 * where anonymous RLS prohibits direct table reads/writes or private resume storage.
 * Never import in client components or use for routine admin CRUD.
 */
export function createPrivilegedSupabaseClient() {
  if (typeof window !== "undefined") {
    throw new Error(
      "createPrivilegedSupabaseClient must only be called on the server."
    );
  }

  const { url, isConfigured } = getSupabasePublicConfig();
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();

  if (
    !isConfigured ||
    !url ||
    !secretKey ||
    secretKey.includes("your_server_only_secret_key")
  ) {
    return null;
  }

  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
