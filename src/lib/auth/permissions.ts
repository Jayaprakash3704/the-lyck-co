import type { AdminRole } from "@/types/database.types";

export type AdminPermission =
  | "dashboard:view"
  | "content:manage"
  | "brands:manage"
  | "services:manage"
  | "events:manage"
  | "media:manage"
  | "banners:manage"
  | "announcements:manage"
  | "jobs:manage"
  | "seo:manage"
  | "enquiries:manage"
  | "applications:manage"
  | "settings:manage"
  | "users:manage"
  | "audit:view";

const EDITOR_PERMISSIONS = new Set<AdminPermission>([
  "dashboard:view",
  "content:manage",
  "brands:manage",
  "services:manage",
  "events:manage",
  "media:manage",
  "banners:manage",
  "announcements:manage",
  "jobs:manage",
  "seo:manage",
]);

const SUPER_ADMIN_PERMISSIONS = new Set<AdminPermission>([
  ...EDITOR_PERMISSIONS,
  "enquiries:manage",
  "applications:manage",
  "settings:manage",
  "users:manage",
  "audit:view",
]);

export function hasPermission(
  role: AdminRole,
  permission: AdminPermission
): boolean {
  if (role === "super_admin") {
    return SUPER_ADMIN_PERMISSIONS.has(permission);
  }
  if (role === "editor") {
    return EDITOR_PERMISSIONS.has(permission);
  }
  return false;
}
