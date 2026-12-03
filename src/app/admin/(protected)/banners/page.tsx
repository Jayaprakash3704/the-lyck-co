import { BannersManager } from "@/components/admin/BannersManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import type { BannerRow } from "@/types/database.types";

export const instant = false;

export default async function AdminBannersPage() {
  const admin = await requireAdminPage("banners:manage");
  const { data } = await admin.supabase
    .from("banners")
    .select("*")
    .order("display_order", { ascending: true });

  return <BannersManager initialBanners={(data ?? []) as BannerRow[]} />;
}
