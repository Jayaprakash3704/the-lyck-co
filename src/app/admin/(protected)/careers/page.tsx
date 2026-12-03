import { JobsManager } from "@/components/admin/JobsManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import type { BrandRow, JobRow } from "@/types/database.types";

export const instant = false;

export default async function AdminCareersPage() {
  const admin = await requireAdminPage("jobs:manage");
  const [jobsRes, brandsRes] = await Promise.all([
    admin.supabase.from("jobs").select("*").order("created_at", { ascending: false }),
    admin.supabase.from("brands").select("*").order("display_order", { ascending: true }),
  ]);

  return (
    <JobsManager
      initialJobs={(jobsRes.data ?? []) as JobRow[]}
      brands={(brandsRes.data ?? []) as BrandRow[]}
    />
  );
}
