import { UsersManager } from "@/components/admin/UsersManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import type { AdminProfileRow } from "@/types/database.types";

export const instant = false;

export default async function AdminUsersPage() {
  const admin = await requireAdminPage("users:manage");
  const { data } = await admin.supabase
    .from("admin_profiles")
    .select("*")
    .order("created_at", { ascending: true });

  return (
    <UsersManager
      initialUsers={(data ?? []) as AdminProfileRow[]}
      currentAdminId={admin.userId}
    />
  );
}
