import { BrandsManager } from "@/components/admin/BrandsManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import type { BrandRow } from "@/types/database.types";

export const instant = false;

export default async function AdminBrandsPage() {
  const admin = await requireAdminPage("brands:manage");
  const { data } = await admin.supabase
    .from("brands")
    .select("*")
    .order("display_order", { ascending: true });

  return <BrandsManager initialBrands={(data ?? []) as BrandRow[]} />;
}
