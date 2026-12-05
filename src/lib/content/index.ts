import { cacheLife, cacheTag } from "next/cache";
import { siteConfig } from "@/config/site";
import { brandsData } from "@/data/brands";
import { announcementsData, eventsData, portfolioData } from "@/data/events";
import { jobsData } from "@/data/jobs";
import { pagesContent } from "@/data/pages";
import { servicesData } from "@/data/services";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import type { Brand, BrandStatus } from "@/types/brand";
import type {
  AnnouncementRow,
  BannerRow,
  BrandRow,
  EventRow,
  JobRow,
  PageRow,
  SeoMetadataRow,
  ServiceRow,
  SiteSettingsRow,
} from "@/types/database.types";
import type { Announcement, EventItem, EventPromoPopupData, EventStatus, PortfolioItem } from "@/types/event";
import type { Job, JobStatus } from "@/types/job";
import type { Service } from "@/types/service";
import type { SiteSettings } from "@/types/site";
import { CACHE_TAGS } from "./cache-tags";
import {
  formatEventDateIST,
  formatEventDateRangeIST,
  resolveActiveEventPopup,
} from "./popup";

function mapBrandStatus(status: BrandRow["status"]): BrandStatus {
  return status === "coming_soon" ? "coming-soon" : status;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.siteSettings);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return siteConfig;

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("singleton_key", "default")
    .maybeSingle<SiteSettingsRow>();

  if (error) {
    throw new Error(`Unable to load site settings: ${error.message}`);
  }
  if (!data) return siteConfig;

  return {
    companyName: data.company_name,
    legalName: data.legal_name,
    tagline: data.tagline,
    description: data.description,
    productionDomain:
      data.production_domain || process.env.NEXT_PUBLIC_SITE_URL || undefined,
    allowIndexing:
      data.allow_indexing && process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true",
    privacyPolicyUrl: data.privacy_policy_url ?? undefined,
    privacyNotice: data.privacy_notice,
    contactFormEnabled: data.contact_form_enabled,
    contact: {
      email: data.email || undefined,
      phone: data.primary_phone || undefined,
      secondaryPhone: data.secondary_phone || undefined,
      address: data.address || undefined,
      mapUrl:
        process.env.NEXT_PUBLIC_MAP_URL ||
        "https://maps.app.goo.gl/iSUJpZ63dnqrHYAGA?g_st=ac",
    },
    socials:
      Array.isArray(data.social_links) && data.social_links.length > 0
        ? data.social_links
        : data.instagram_url
          ? [
              {
                platform: "instagram",
                label: data.instagram_handle || "@lyck.events",
                url: data.instagram_url,
              },
            ]
          : [],
    features: {
      showPortfolio: data.show_portfolio,
      showAnnouncements: data.show_announcements,
    },
    logos: {
      dark: {
        src:
          data.logo_dark_url &&
          !data.logo_dark_url.startsWith("/brand/lyck-logo-dark.svg")
            ? data.logo_dark_url
            : "/brand/lyck-logo-compact.webp",
        alt: `${data.company_name} official logo`,
        width: 640,
        height: 321,
      },
      light: {
        src:
          data.logo_light_url &&
          !data.logo_light_url.startsWith("/brand/lyck-logo-light.svg")
            ? data.logo_light_url
            : "/brand/lyck-logo-full.webp",
        alt: `${data.company_name} official logo`,
        width: 800,
        height: 486,
      },
    },
  };
}

export async function getPagesContent() {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.pages);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return pagesContent;

  const { data, error } = await supabase
    .from("pages")
    .select("slug, content")
    .eq("status", "published");

  if (error) {
    throw new Error(`Unable to load pages content: ${error.message}`);
  }

  const rows = (data ?? []) as Pick<PageRow, "slug" | "content">[];
  const bySlug = new Map(rows.map((r) => [r.slug, r.content]));

  return {
    home: (bySlug.get("home") as typeof pagesContent.home | undefined) ?? pagesContent.home,
    about: (bySlug.get("about") as typeof pagesContent.about | undefined) ?? pagesContent.about,
    services:
      (bySlug.get("services") as typeof pagesContent.services | undefined) ??
      pagesContent.services,
    events:
      (bySlug.get("events") as typeof pagesContent.events | undefined) ??
      pagesContent.events,
    careers: (bySlug.get("careers") as typeof pagesContent.careers | undefined) ?? pagesContent.careers,
    contact:
      (bySlug.get("contact") as (typeof pagesContent.contact & { disabledNotice?: string }) | undefined) ??
      pagesContent.contact,
  };
}

export async function getBrands(): Promise<Brand[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.brands);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return brandsData;

  const { data, error } = await supabase
    .from("brands")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    throw new Error(`Unable to load brands: ${error.message}`);
  }

  const rows = (data ?? []) as BrandRow[];
  return rows.map((b) => ({
    id: b.id,
    name: b.name,
    slug: b.slug,
    shortLabel: b.short_label,
    tagline: b.tagline ?? undefined,
    description: b.description,
    extendedDescription: b.extended_description ?? undefined,
    logo: b.logo_url ? { src: b.logo_url, alt: `${b.name} logo` } : undefined,
    coverImage: b.cover_image_url
      ? { src: b.cover_image_url, alt: b.name }
      : undefined,
    status: mapBrandStatus(b.status),
    statusLabel: b.status_label,
    ctaLabel: b.cta_label,
    externalUrl: b.external_url ?? undefined,
    services: [],
    seo: {
      title: b.seo_title || `${b.name} | The LYCK Co.`,
      description: b.seo_description || b.short_description,
      noIndex: b.no_index || b.status === "coming_soon",
    },
  }));
}

export async function getVisibleBrands(): Promise<Brand[]> {
  const brands = await getBrands();
  return brands.filter((brand) => brand.status !== "draft");
}

export async function getPublishedBrands(): Promise<Brand[]> {
  const brands = await getBrands();
  return brands.filter((brand) => brand.status === "published");
}

export async function getBrandBySlug(slug: string): Promise<Brand | undefined> {
  const brands = await getBrands();
  return brands.find((brand) => brand.slug === slug);
}

export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.services, CACHE_TAGS.brands);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return servicesData;

  const [servicesRes, brandsRes] = await Promise.all([
    supabase
      .from("services")
      .select("*")
      .eq("status", "published")
      .order("display_order", { ascending: true }),
    supabase.from("brands").select("id, slug"),
  ]);

  if (servicesRes.error) {
    throw new Error(`Unable to load services: ${servicesRes.error.message}`);
  }

  const brandSlugById = new Map(
    ((brandsRes.data ?? []) as Array<{ id: string; slug: string }>).map((b) => [
      b.id,
      b.slug,
    ])
  );

  return ((servicesRes.data ?? []) as ServiceRow[]).map((s) => ({
    id: s.id,
    title: s.title,
    slug: s.slug,
    brandSlug: brandSlugById.get(s.brand_id) ?? "events",
    summary: s.short_description,
    details: s.description ?? undefined,
    approvalStatus: s.approval_status,
    highlights: Array.isArray(s.highlights) ? s.highlights : undefined,
  }));
}

export async function getActiveServices(): Promise<Service[]> {
  const services = await getServices();
  return services.filter((service) => service.approvalStatus !== "future");
}

export async function getServicesByBrand(brandSlug: string): Promise<Service[]> {
  const services = await getServices();
  return services.filter((service) => service.brandSlug === brandSlug);
}

export async function getAllEvents(): Promise<EventItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.events, CACHE_TAGS.brands);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return eventsData;

  const [eventsRes, brandsRes] = await Promise.all([
    supabase
      .from("events")
      .select("*")
      .eq("publication_status", "published")
      .order("starts_at", { ascending: true }),
    supabase.from("brands").select("id, slug"),
  ]);

  if (eventsRes.error) {
    throw new Error(`Unable to load events: ${eventsRes.error.message}`);
  }

  const brandSlugById = new Map(
    ((brandsRes.data ?? []) as Array<{ id: string; slug: string }>).map((b) => [
      b.id,
      b.slug,
    ])
  );

  return ((eventsRes.data ?? []) as EventRow[]).map((ev) => ({
    id: ev.id,
    title: ev.title,
    slug: ev.slug,
    brandSlug: brandSlugById.get(ev.brand_id) ?? "events",
    date: formatEventDateRangeIST(ev.starts_at, ev.ends_at),
    startsAt: ev.starts_at,
    endsAt: ev.ends_at ?? undefined,
    venue: ev.venue || undefined,
    location: ev.venue ? `${ev.venue}, ${ev.location}` : ev.location,
    shortDescription: ev.short_description,
    fullDescription: ev.description,
    registrationUrl: ev.registration_url || undefined,
    mapUrl: ev.map_url || undefined,
    status: (ev.event_status === "postponed"
      ? "announced"
      : ev.event_status) as EventStatus,
    banner: ev.cover_image_url
      ? { src: ev.cover_image_url, alt: ev.title }
      : undefined,
    highlights: Array.isArray(ev.highlights) ? ev.highlights : undefined,
    seo: {
      title: ev.seo_title || `${ev.title} | The LYCK Co.`,
      description: ev.seo_description || ev.short_description,
    },
  }));
}

export async function getUpcomingEvents(): Promise<EventItem[]> {
  const events = await getAllEvents();
  return events.filter(
    (event) => event.status === "upcoming" || event.status === "announced"
  );
}

export async function getEventBySlug(
  slug: string
): Promise<EventItem | undefined> {
  const events = await getAllEvents();
  return events.find((event) => event.slug === slug);
}

export async function getAnnouncementsByBrand(
  brandSlug: string
): Promise<Announcement[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.announcements, CACHE_TAGS.brands);

  const settings = await getSiteSettings();
  if (!settings.features.showAnnouncements) return [];

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return announcementsData.filter((item) => item.brandSlug === brandSlug);
  }

  const [annRes, brandsRes] = await Promise.all([
    supabase
      .from("announcements")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false }),
    supabase.from("brands").select("id, slug"),
  ]);

  if (annRes.error) return [];

  const brandSlugById = new Map(
    ((brandsRes.data ?? []) as Array<{ id: string; slug: string }>).map((b) => [
      b.id,
      b.slug,
    ])
  );

  return ((annRes.data ?? []) as AnnouncementRow[])
    .filter((a) => !a.brand_id || brandSlugById.get(a.brand_id) === brandSlug)
    .map((a) => ({
      id: a.id,
      title: a.title,
      brandSlug,
      date: formatEventDateIST(a.starts_at ?? a.created_at),
      summary: a.summary,
    }));
}

export async function getActiveBanners(placement?: BannerRow["placement"]) {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.banners);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("banners")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (placement) {
    query = query.eq("placement", placement);
  } else {
    query = query.neq("placement", "homepage_popup");
  }

  const { data } = await query;
  const now = Date.now();
  return ((data ?? []) as BannerRow[]).filter((b) => {
    if (!b.is_active) return false;
    if (b.starts_at && new Date(b.starts_at).getTime() > now) return false;
    if (b.ends_at && new Date(b.ends_at).getTime() < now) return false;
    return true;
  });
}

export async function getActiveHomepagePopup(): Promise<EventPromoPopupData | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.banners, CACHE_TAGS.events);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return null;

  const [bannersRes, eventsRes] = await Promise.all([
    supabase
      .from("banners")
      .select("*")
      .eq("placement", "homepage_popup")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("updated_at", { ascending: false }),
    supabase
      .from("events")
      .select("*")
      .eq("publication_status", "published")
      .eq("event_status", "upcoming"),
  ]);

  if (bannersRes.error || eventsRes.error) {
    return null;
  }

  return resolveActiveEventPopup(
    (bannersRes.data ?? []) as BannerRow[],
    (eventsRes.data ?? []) as EventRow[],
    Date.now()
  );
}

export async function getPortfolioItems(
  brandSlug?: string
): Promise<PortfolioItem[]> {
  const settings = await getSiteSettings();
  if (!settings.features.showPortfolio) {
    return [];
  }
  if (!brandSlug) {
    return portfolioData;
  }
  return portfolioData.filter((item) => item.brandSlug === brandSlug);
}

export async function getJobs(): Promise<Job[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.jobs, CACHE_TAGS.brands);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return jobsData.filter((job) => job.status === "open");

  const [jobsRes, brandsRes] = await Promise.all([
    supabase
      .from("jobs")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false }),
    supabase.from("brands").select("id, name"),
  ]);

  if (jobsRes.error) {
    throw new Error(`Unable to load jobs: ${jobsRes.error.message}`);
  }

  const brandNameById = new Map(
    ((brandsRes.data ?? []) as Array<{ id: string; name: string }>).map((b) => [
      b.id,
      b.name,
    ])
  );

  const now = Date.now();
  return ((jobsRes.data ?? []) as JobRow[])
    .filter(
      (j) =>
        !j.application_deadline ||
        new Date(j.application_deadline).getTime() >= now
    )
    .map((j) => ({
      id: j.id,
      title: j.title,
      slug: j.slug,
      division: j.brand_id
        ? brandNameById.get(j.brand_id) ?? "The LYCK Co."
        : "The LYCK Co.",
      location: j.location,
      employmentType: j.employment_type,
      summary: j.description,
      status: "open" as JobStatus,
    }));
}

export async function getPageMetadata(
  entityType: SeoMetadataRow["entity_type"],
  entitySlug: string
): Promise<SeoMetadataRow | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.seo);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("seo_metadata")
    .select("*")
    .eq("entity_type", entityType)
    .eq("entity_slug", entitySlug)
    .maybeSingle<SeoMetadataRow>();

  return data ?? null;
}
