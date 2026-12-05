import type { Metadata } from "next";
import { getPageMetadata, getSiteSettings } from "@/lib/content";
import type { EventItem } from "@/types/event";

export async function getBaseUrl(): Promise<string | undefined> {
  const settings = await getSiteSettings();
  if (!settings.productionDomain) {
    return undefined;
  }
  return settings.productionDomain.replace(/\/+$/, "");
}

interface BuildMetadataOptions {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
  ogImage?: string;
  seoLookup?: {
    entityType: "page" | "brand" | "event" | "service";
    entitySlug: string;
  };
}

export async function buildMetadata({
  title,
  description,
  path = "/",
  noIndex = false,
  ogImage,
  seoLookup,
}: BuildMetadataOptions): Promise<Metadata> {
  const [settings, baseUrl, override] = await Promise.all([
    getSiteSettings(),
    getBaseUrl(),
    seoLookup
      ? getPageMetadata(seoLookup.entityType, seoLookup.entitySlug)
      : Promise.resolve(null),
  ]);

  const rawTitle = override?.meta_title || title;
  const suffix = ` | ${settings.companyName}`;
  const resolvedTitle = rawTitle.endsWith(suffix)
    ? rawTitle.slice(0, -suffix.length)
    : rawTitle;
  const resolvedDesc = override?.meta_description || description;
  const resolvedOgTitle = override?.og_title || resolvedTitle;
  const resolvedOgImage = override?.og_image || ogImage || "/brand/lyck-og-image.png";
  const shouldNoIndex =
    noIndex || Boolean(override?.no_index) || !settings.allowIndexing;

  const canonicalUrl =
    override?.canonical_override ||
    (baseUrl ? `${baseUrl}${path === "/" ? "" : path}` : undefined);

  return {
    title: resolvedTitle,
    description: resolvedDesc,
    metadataBase: baseUrl ? new URL(baseUrl) : undefined,
    alternates: canonicalUrl ? { canonical: canonicalUrl } : undefined,
    robots: shouldNoIndex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title: resolvedOgTitle,
      description: resolvedDesc,
      siteName: settings.companyName,
      type: "website",
      url: canonicalUrl,
      images: resolvedOgImage ? [{ url: resolvedOgImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedOgTitle,
      description: resolvedDesc,
      images: resolvedOgImage ? [resolvedOgImage] : undefined,
    },
  };
}

export async function getOrganizationJsonLd() {
  const [settings, baseUrl] = await Promise.all([
    getSiteSettings(),
    getBaseUrl(),
  ]);

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.companyName,
    description: settings.description,
    slogan: settings.tagline,
    ...(baseUrl ? { url: baseUrl } : {}),
    ...(settings.socials.length > 0
      ? { sameAs: settings.socials.map((s) => s.url) }
      : {}),
  };
}

export async function getEventJsonLd(event: EventItem) {
  const [settings, baseUrl] = await Promise.all([
    getSiteSettings(),
    getBaseUrl(),
  ]);

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.shortDescription,
    startDate: event.startsAt ?? event.date,
    ...(event.endsAt ? { endDate: event.endsAt } : {}),
    location: {
      "@type": "Place",
      name: event.location,
    },
    organizer: {
      "@type": "Organization",
      name: settings.companyName,
      ...(baseUrl ? { url: baseUrl } : {}),
    },
  };
}
