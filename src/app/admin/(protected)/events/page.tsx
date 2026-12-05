import { EventsManager } from "@/components/admin/EventsManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import { getSupabasePublicConfig } from "@/lib/supabase/env";
import type { BrandRow, EventRow, MediaRow } from "@/types/database.types";

export const instant = false;

export default async function AdminEventsPage() {
  const admin = await requireAdminPage("events:manage");
  const { url } = getSupabasePublicConfig();

  const [eventsRes, brandsRes, mediaRes] = await Promise.all([
    admin.supabase
      .from("events")
      .select("*")
      .order("starts_at", { ascending: false }),
    admin.supabase
      .from("brands")
      .select("*")
      .order("display_order", { ascending: true }),
    admin.supabase
      .from("media")
      .select("*")
      .eq("storage_bucket", "website-media")
      .order("created_at", { ascending: false }),
  ]);

  return (
    <EventsManager
      initialEvents={(eventsRes.data ?? []) as EventRow[]}
      brands={(brandsRes.data ?? []) as BrandRow[]}
      mediaItems={(mediaRes.data ?? []) as MediaRow[]}
      supabaseUrl={url ?? ""}
    />
  );
}
