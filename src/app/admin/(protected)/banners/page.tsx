import { BannersManager } from "@/components/admin/BannersManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import { getSupabasePublicConfig } from "@/lib/supabase/env";
import type { BannerRow, EventRow, MediaRow } from "@/types/database.types";

export const instant = false;

export default async function AdminBannersPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [admin, resolvedSearchParams] = await Promise.all([
    requireAdminPage("banners:manage"),
    searchParams,
  ]);
  const { url } = getSupabasePublicConfig();

  const [bannersRes, eventsRes, mediaRes] = await Promise.all([
    admin.supabase
      .from("banners")
      .select("*")
      .order("display_order", { ascending: true }),
    admin.supabase
      .from("events")
      .select("*")
      .order("starts_at", { ascending: true }),
    admin.supabase
      .from("media")
      .select("*")
      .eq("storage_bucket", "website-media")
      .order("created_at", { ascending: false }),
  ]);

  const initialTab =
    resolvedSearchParams.tab === "banners" ? "banners" : "popup";

  return (
    <BannersManager
      initialBanners={(bannersRes.data ?? []) as BannerRow[]}
      events={(eventsRes.data ?? []) as EventRow[]}
      mediaItems={(mediaRes.data ?? []) as MediaRow[]}
      supabaseUrl={url ?? ""}
      initialTab={initialTab}
    />
  );
}
