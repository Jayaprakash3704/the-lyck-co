import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AdminProfileRow } from "@/types/database.types";
import { hasPermission, type AdminPermission } from "./permissions";

export interface AuthenticatedAdmin {
  userId: string;
  email: string;
  profile: AdminProfileRow;
  supabase: NonNullable<Awaited<ReturnType<typeof createServerSupabaseClient>>>;
}

export async function getCurrentAdmin(): Promise<AuthenticatedAdmin | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return null;
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("*")
    .eq("id", user.id)
    .eq("is_active", true)
    .maybeSingle<AdminProfileRow>();

  if (profileError || !profile) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? profile.email,
    profile,
    supabase,
  };
}

/**
 * Use inside Server Components (admin pages) — redirects to /admin/login if unauthorized.
 */
export async function requireAdminPage(
  permission: AdminPermission = "dashboard:view"
): Promise<AuthenticatedAdmin> {
  await connection();
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login?error=unauthorized");
  }

  if (!hasPermission(admin.profile.role, permission)) {
    redirect("/admin?error=forbidden");
  }

  return admin;
}

/**
 * Use inside Server Actions and API Route Handlers — throws explicit error instead of redirecting.
 */
export async function requireAdminAction(
  permission: AdminPermission
): Promise<AuthenticatedAdmin> {
  const admin = await getCurrentAdmin();

  if (!admin) {
    throw new Error("Unauthorized: Active administrator session required.");
  }

  if (!hasPermission(admin.profile.role, permission)) {
    throw new Error("Forbidden: Insufficient administrative permissions.");
  }

  return admin;
}
