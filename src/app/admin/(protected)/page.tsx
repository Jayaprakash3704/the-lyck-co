import {
  Briefcase,
  Building2,
  Calendar,
  FileCheck2,
  Layers,
  MessageSquare,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { AdminBadge, AdminCard } from "@/components/ui/admin/primitives";
import { hasPermission } from "@/lib/auth/permissions";
import { requireAdminPage } from "@/lib/auth/require-admin";
import type {
  ApplicationRow,
  BrandRow,
  EnquiryRow,
  EventRow,
} from "@/types/database.types";

function formatIST(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export const instant = false;

export default async function AdminDashboardPage() {
  const admin = await requireAdminPage("dashboard:view");
  const isSuperAdmin = hasPermission(admin.profile.role, "enquiries:manage");

  const [
    brandsRes,
    servicesRes,
    eventsRes,
    jobsRes,
    upcomingEventsRes,
    enquiriesTotalRes,
    enquiriesNewRes,
    recentEnquiriesRes,
    applicationsRes,
    recentApplicationsRes,
  ] = await Promise.all([
    admin.supabase
      .from("brands")
      .select("id, name, slug, status, status_label, display_order")
      .order("display_order", { ascending: true }),
    admin.supabase
      .from("services")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    admin.supabase
      .from("events")
      .select("id", { count: "exact", head: true })
      .eq("publication_status", "published")
      .eq("event_status", "upcoming"),
    admin.supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    admin.supabase
      .from("events")
      .select("id, title, slug, location, starts_at, event_status")
      .eq("publication_status", "published")
      .eq("event_status", "upcoming")
      .order("starts_at", { ascending: true })
      .limit(5),
    isSuperAdmin
      ? admin.supabase.from("enquiries").select("id", { count: "exact", head: true })
      : Promise.resolve({ count: null }),
    isSuperAdmin
      ? admin.supabase
          .from("enquiries")
          .select("id", { count: "exact", head: true })
          .eq("status", "new")
      : Promise.resolve({ count: null }),
    isSuperAdmin
      ? admin.supabase
          .from("enquiries")
          .select("id, full_name, email, subject, status, created_at")
          .order("created_at", { ascending: false })
          .limit(5)
      : Promise.resolve({ data: [] as Partial<EnquiryRow>[] }),
    isSuperAdmin
      ? admin.supabase
          .from("applications")
          .select("id", { count: "exact", head: true })
          .eq("status", "received")
      : Promise.resolve({ count: null }),
    isSuperAdmin
      ? admin.supabase
          .from("applications")
          .select("id, full_name, email, status, created_at")
          .order("created_at", { ascending: false })
          .limit(5)
      : Promise.resolve({ data: [] as Partial<ApplicationRow>[] }),
  ]);

  const brands = (brandsRes.data ?? []) as Pick<
    BrandRow,
    "id" | "name" | "slug" | "status" | "status_label" | "display_order"
  >[];
  const activeDivisionsCount = brands.filter(
    (b) => b.status === "published"
  ).length;
  const upcomingEvents = (upcomingEventsRes.data ?? []) as Pick<
    EventRow,
    "id" | "title" | "slug" | "location" | "starts_at" | "event_status"
  >[];
  const recentEnquiries = (recentEnquiriesRes.data ?? []) as Pick<
    EnquiryRow,
    "id" | "full_name" | "email" | "subject" | "status" | "created_at"
  >[];
  const recentApplications = (recentApplicationsRes.data ?? []) as Pick<
    ApplicationRow,
    "id" | "full_name" | "email" | "status" | "created_at"
  >[];

  const stats = [
    ...(isSuperAdmin
      ? [
          {
            label: "Total Enquiries",
            value: enquiriesTotalRes.count ?? 0,
            icon: MessageSquare,
            href: "/admin/enquiries",
          },
          {
            label: "New Enquiries",
            value: enquiriesNewRes.count ?? 0,
            icon: MessageSquare,
            href: "/admin/enquiries",
          },
          {
            label: "Received Applications",
            value: applicationsRes.count ?? 0,
            icon: FileCheck2,
            href: "/admin/applications",
          },
        ]
      : []),
    {
      label: "Upcoming Events",
      value: eventsRes.count ?? 0,
      icon: Calendar,
      href: "/admin/events",
    },
    {
      label: "Published Services",
      value: servicesRes.count ?? 0,
      icon: Layers,
      href: "/admin/services",
    },
    {
      label: "Active Divisions",
      value: activeDivisionsCount,
      icon: Building2,
      href: "/admin/brands",
    },
    {
      label: "Open Job Roles",
      value: jobsRes.count ?? 0,
      icon: Briefcase,
      href: "/admin/careers",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-black">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Welcome back, {admin.profile.full_name}. Manage The LYCK Co. platform below.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/events"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#460C27] px-3 py-2 text-xs font-medium text-[#F3F3F4] hover:bg-[#5c1435]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Event
          </Link>
          <Link
            href="/admin/banners?tab=popup"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#460C27]/30 bg-white px-3 py-2 text-xs font-medium text-[#460C27] hover:bg-[#F7E6D6]/50"
          >
            Event Popup
          </Link>
          <Link
            href="/admin/services"
            className="inline-flex items-center gap-1.5 rounded-md border border-black/15 bg-white px-3 py-2 text-xs font-medium text-black hover:bg-neutral-50"
          >
            <Plus className="h-3.5 w-3.5" />
            New Service
          </Link>
          <Link
            href="/admin/website"
            className="inline-flex items-center gap-1.5 rounded-md border border-black/15 bg-white px-3 py-2 text-xs font-medium text-black hover:bg-neutral-50"
          >
            Edit Website Copy
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href}>
              <AdminCard className="p-5 transition-colors hover:border-[#460C27]/40">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    {stat.label}
                  </span>
                  <Icon className="h-4 w-4 text-[#460C27]" />
                </div>
                <p className="mt-3 font-heading text-3xl font-bold text-black">
                  {stat.value}
                </p>
              </AdminCard>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Division Publication Status */}
        <AdminCard className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-black">
              Business Divisions
            </h2>
            <Link
              href="/admin/brands"
              className="text-xs font-medium text-[#460C27] hover:underline"
            >
              Manage all
            </Link>
          </div>
          <div className="mt-4 divide-y divide-black/10">
            {brands.length === 0 ? (
              <p className="py-6 text-sm text-neutral-500">
                No divisions configured yet.
              </p>
            ) : (
              brands.map((brand) => (
                <div
                  key={brand.id}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-black">{brand.name}</p>
                    <p className="text-xs text-neutral-500">/brands/{brand.slug}</p>
                  </div>
                  <AdminBadge
                    variant={
                      brand.status === "published"
                        ? "success"
                        : brand.status === "coming_soon"
                          ? "warning"
                          : "neutral"
                    }
                  >
                    {brand.status_label}
                  </AdminBadge>
                </div>
              ))
            )}
          </div>
        </AdminCard>

        {/* Upcoming Events */}
        <AdminCard className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-black">
              Upcoming Events (IST)
            </h2>
            <Link
              href="/admin/events"
              className="text-xs font-medium text-[#460C27] hover:underline"
            >
              Manage all
            </Link>
          </div>
          <div className="mt-4 divide-y divide-black/10">
            {upcomingEvents.length === 0 ? (
              <p className="py-6 text-sm text-neutral-500">
                No upcoming published events.
              </p>
            ) : (
              upcomingEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-black">
                      {ev.title}
                    </p>
                    <p className="truncate text-xs text-neutral-500">
                      {ev.location} · {formatIST(ev.starts_at)}
                    </p>
                  </div>
                  <AdminBadge variant="burgundy">{ev.event_status}</AdminBadge>
                </div>
              ))
            )}
          </div>
        </AdminCard>

        {/* Recent Enquiries (Super Admin only) */}
        {isSuperAdmin && (
          <AdminCard className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-semibold text-black">
                Recent Customer Enquiries
              </h2>
              <Link
                href="/admin/enquiries"
                className="text-xs font-medium text-[#460C27] hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="mt-4 divide-y divide-black/10">
              {recentEnquiries.length === 0 ? (
                <p className="py-6 text-sm text-neutral-500">
                  No enquiries received yet.
                </p>
              ) : (
                recentEnquiries.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-black">
                        {item.full_name}
                      </p>
                      <p className="truncate text-xs text-neutral-500">
                        {item.subject} · {formatIST(item.created_at)}
                      </p>
                    </div>
                    <AdminBadge
                      variant={item.status === "new" ? "warning" : "neutral"}
                    >
                      {item.status}
                    </AdminBadge>
                  </div>
                ))
              )}
            </div>
          </AdminCard>
        )}

        {/* Recent Job Applications (Super Admin only) */}
        {isSuperAdmin && (
          <AdminCard className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-semibold text-black">
                Recent Job Applications
              </h2>
              <Link
                href="/admin/applications"
                className="text-xs font-medium text-[#460C27] hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="mt-4 divide-y divide-black/10">
              {recentApplications.length === 0 ? (
                <p className="py-6 text-sm text-neutral-500">
                  No applications received yet.
                </p>
              ) : (
                recentApplications.map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-black">
                        {app.full_name}
                      </p>
                      <p className="truncate text-xs text-neutral-500">
                        {app.email} · {formatIST(app.created_at)}
                      </p>
                    </div>
                    <AdminBadge
                      variant={app.status === "received" ? "warning" : "neutral"}
                    >
                      {app.status}
                    </AdminBadge>
                  </div>
                ))
              )}
            </div>
          </AdminCard>
        )}
      </div>
    </div>
  );
}
