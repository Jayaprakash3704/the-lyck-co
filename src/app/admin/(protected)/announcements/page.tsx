import { AnnouncementsManager } from "@/components/admin/AnnouncementsManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import type { AnnouncementRow, BrandRow } from "@/types/database.types";

export const instant = false;

export default async function AdminAnnouncementsPage() {
  const admin = await requireAdminPage("announcements:manage");
  const [annRes, brandsRes] = await Promise.all([
    admin.supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false }),
    admin.supabase
      .from("brands")
      .select("*")
      .order("display_order", { ascending: true }),
  ]);

  return (
    <AnnouncementsManager
      initialAnnouncements={(annRes.data ?? []) as AnnouncementRow[]}
      brands={(brandsRes.data ?? []) as BrandRow[]}
    />
  );
}
