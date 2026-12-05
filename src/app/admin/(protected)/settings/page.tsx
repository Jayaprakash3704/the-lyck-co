import { SettingsManager } from "@/components/admin/SettingsManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import type { SiteSettingsRow } from "@/types/database.types";

export const instant = false;

export default async function AdminSettingsPage() {
  const admin = await requireAdminPage("settings:manage");
  const { data } = await admin.supabase
    .from("site_settings")
    .select("*")
    .eq("singleton_key", "default")
    .maybeSingle<SiteSettingsRow>();

  return <SettingsManager initialSettings={data ?? null} />;
}
