import { EventsManager } from "@/components/admin/EventsManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import type { BrandRow, EventRow } from "@/types/database.types";

export const instant = false;

export default async function AdminEventsPage() {
  const admin = await requireAdminPage("events:manage");

  const [eventsRes, brandsRes] = await Promise.all([
    admin.supabase
      .from("events")
      .select("*")
      .order("starts_at", { ascending: false }),
    admin.supabase
      .from("brands")
      .select("*")
      .order("display_order", { ascending: true }),
  ]);

  return (
    <EventsManager
      initialEvents={(eventsRes.data ?? []) as EventRow[]}
      brands={(brandsRes.data ?? []) as BrandRow[]}
    />
  );
}
