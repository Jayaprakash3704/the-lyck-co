import { WebsiteContentManager } from "@/components/admin/WebsiteContentManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import type { PageRow } from "@/types/database.types";

export const instant = false;

export default async function AdminWebsitePage() {
  const admin = await requireAdminPage("content:manage");
  const { data } = await admin.supabase
    .from("pages")
    .select("*")
    .order("title", { ascending: true });

  return <WebsiteContentManager initialPages={(data ?? []) as PageRow[]} />;
}
