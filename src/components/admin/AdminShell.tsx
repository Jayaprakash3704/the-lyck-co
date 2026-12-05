"use client";

import {
  Briefcase,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  PanelLeftClose,
  Search,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { AdminBadge } from "@/components/ui/admin/primitives";
import { hasPermission, type AdminPermission } from "@/lib/auth/permissions";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { AdminProfileRow } from "@/types/database.types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: AdminPermission;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, permission: "dashboard:view" },
  { label: "Website Content", href: "/admin/website", icon: FileText, permission: "content:manage" },
  { label: "Business Divisions", href: "/admin/brands", icon: Building2, permission: "brands:manage" },
  { label: "Services", href: "/admin/services", icon: Layers, permission: "services:manage" },
  { label: "Events", href: "/admin/events", icon: Calendar, permission: "events:manage" },
  { label: "Media Library", href: "/admin/media", icon: ImageIcon, permission: "media:manage" },
  { label: "Banners & Popup", href: "/admin/banners", icon: PanelLeftClose, permission: "banners:manage" },
  { label: "Announcements", href: "/admin/announcements", icon: Megaphone, permission: "announcements:manage" },
  { label: "Customer Enquiries", href: "/admin/enquiries", icon: MessageSquare, permission: "enquiries:manage" },
  { label: "Careers", href: "/admin/careers", icon: Briefcase, permission: "jobs:manage" },
  { label: "Job Applications", href: "/admin/applications", icon: FileCheck2, permission: "applications:manage" },
  { label: "SEO Management", href: "/admin/seo", icon: Search, permission: "seo:manage" },
  { label: "Website Settings", href: "/admin/settings", icon: Settings, permission: "settings:manage" },
  { label: "Admin Management", href: "/admin/users", icon: Users, permission: "users:manage" },
  { label: "Audit Logs", href: "/admin/audit-logs", icon: ShieldCheck, permission: "audit:view" },
];

export function AdminShell({
  profile,
  children,
}: {
  profile: AdminProfileRow;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const visibleItems = NAV_ITEMS.filter((item) =>
    hasPermission(profile.role, item.permission)
  );

  const currentNav =
    visibleItems.find((item) =>
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname.startsWith(item.href)
    ) ?? visibleItems[0];

  async function handleLogout() {
    setSigningOut(true);
    try {
      const supabase = createBrowserSupabaseClient();
      await supabase.auth.signOut();
      toast.success("Signed out");
      window.location.replace("/admin/login");
    } catch {
      toast.error("Failed to sign out");
      setSigningOut(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-[#F3F3F4] text-black">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-black text-[#F3F3F4] transition-all duration-200 lg:static",
          collapsed ? "lg:w-16" : "lg:w-64",
          mobileOpen ? "w-64 translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          {!collapsed && (
            <Link href="/admin" aria-label="The LYCK Co. Admin Dashboard">
              <BrandLogo variant="light" size="sm" className="px-2.5 py-1" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded p-1.5 text-[#F7E6D6]/70 hover:bg-white/10 hover:text-[#F7E6D6] lg:inline-flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded p-1.5 text-[#F7E6D6]/70 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#460C27] text-[#F7E6D6]"
                    : "text-neutral-300 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <Link
            href="/"
            target="_blank"
            className={cn(
              "flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-[#F7E6D6]/80 hover:bg-white/10 hover:text-[#F7E6D6]"
            )}
          >
            <Globe className="h-4 w-4 shrink-0" />
            {!collapsed && (
              <>
                <span className="flex-1">View Public Site</span>
                <ExternalLink className="h-3 w-3" />
              </>
            )}
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-black/10 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-2 text-neutral-700 hover:bg-neutral-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
              <Link href="/admin" className="text-neutral-500 hover:text-black">
                Admin
              </Link>
              {currentNav && currentNav.href !== "/admin" && (
                <>
                  <span className="text-neutral-300">/</span>
                  <span className="font-medium text-black">
                    {currentNav.label}
                  </span>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-black">
                {profile.full_name}
              </p>
              <p className="text-xs text-neutral-500">{profile.email}</p>
            </div>
            <AdminBadge variant={profile.role === "super_admin" ? "burgundy" : "neutral"}>
              {profile.role === "super_admin" ? "Super Admin" : "Editor"}
            </AdminBadge>
            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 rounded-md border border-black/15 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
