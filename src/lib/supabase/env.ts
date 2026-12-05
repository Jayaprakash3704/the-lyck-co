export function getSupabasePublicConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  return {
    url: url || null,
    publishableKey: publishableKey || null,
    isConfigured: Boolean(
      url &&
        publishableKey &&
        !url.includes("your-project-id") &&
        !publishableKey.includes("your_publishable_key")
    ),
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicConfig().isConfigured;
}
