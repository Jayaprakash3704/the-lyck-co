import { ApplicationsManager } from "@/components/admin/ApplicationsManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import type { ApplicationRow, JobRow } from "@/types/database.types";

export const instant = false;

export default async function AdminApplicationsPage() {
  const admin = await requireAdminPage("applications:manage");
  const [appsRes, jobsRes] = await Promise.all([
    admin.supabase
      .from("applications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
    admin.supabase.from("jobs").select("*").order("created_at", { ascending: false }),
  ]);

  return (
    <ApplicationsManager
      initialApplications={(appsRes.data ?? []) as ApplicationRow[]}
      jobs={(jobsRes.data ?? []) as JobRow[]}
    />
  );
}
