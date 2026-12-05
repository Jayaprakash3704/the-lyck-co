import { SeoManager } from "@/components/admin/SeoManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import type { SeoMetadataRow } from "@/types/database.types";

export const instant = false;

export default async function AdminSeoPage() {
  const admin = await requireAdminPage("seo:manage");
  const { data } = await admin.supabase
    .from("seo_metadata")
    .select("*")
    .order("entity_type", { ascending: true })
    .order("entity_slug", { ascending: true });

  return <SeoManager initialRows={(data ?? []) as SeoMetadataRow[]} />;
}
