import { EnquiriesManager } from "@/components/admin/EnquiriesManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import type { EnquiryRow } from "@/types/database.types";

export const instant = false;

export default async function AdminEnquiriesPage() {
  const admin = await requireAdminPage("enquiries:manage");
  const { data } = await admin.supabase
    .from("enquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  return <EnquiriesManager initialEnquiries={(data ?? []) as EnquiryRow[]} />;
}
