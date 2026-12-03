import { MediaManager } from "@/components/admin/MediaManager";
import { requireAdminPage } from "@/lib/auth/require-admin";
import { getSupabasePublicConfig } from "@/lib/supabase/env";
import type { MediaRow } from "@/types/database.types";

export const instant = false;

export default async function AdminMediaPage() {
  const admin = await requireAdminPage("media:manage");
  const { url } = getSupabasePublicConfig();

  const { data } = await admin.supabase
    .from("media")
    .select("*")
    .neq("storage_bucket", "resumes")
    .order("created_at", { ascending: false })
    .limit(60);

  return (
    <MediaManager
      initialMedia={(data ?? []) as MediaRow[]}
      supabaseUrl={url ?? ""}
    />
  );
}
