import { ServicesManager } from "@/components/admin/ServicesManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import type { BrandRow, ServiceRow } from "@/types/database.types";

export const instant = false;

export default async function AdminServicesPage() {
  const admin = await requireAdminPage("services:manage");

  const [servicesRes, brandsRes] = await Promise.all([
    admin.supabase
      .from("services")
      .select("*")
      .order("display_order", { ascending: true }),
    admin.supabase
      .from("brands")
      .select("*")
      .order("display_order", { ascending: true }),
  ]);

  return (
    <ServicesManager
      initialServices={(servicesRes.data ?? []) as ServiceRow[]}
      brands={(brandsRes.data ?? []) as BrandRow[]}
    />
  );
}
