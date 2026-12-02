import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/content";
import type { EventItem } from "@/types/event";

export function getBaseUrl(): string | undefined {
  const settings = getSiteSettings();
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
}

export function buildMetadata({
  title,
  description,
  path = "/",
  noIndex = false,
  ogImage,
}: BuildMetadataOptions): Metadata {
  const settings = getSiteSettings();
  const baseUrl = getBaseUrl();
  const shouldNoIndex = noIndex || !settings.allowIndexing;
  const canonicalUrl = baseUrl
    ? `${baseUrl}${path === "/" ? "" : path}`
    : undefined;

  return {
    title,
    description,
    metadataBase: baseUrl ? new URL(baseUrl) : undefined,
    alternates: canonicalUrl ? { canonical: canonicalUrl } : undefined,
    robots: shouldNoIndex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title,
      description,
      siteName: settings.companyName,
      type: "website",
      url: canonicalUrl,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export function getOrganizationJsonLd() {
  const settings = getSiteSettings();
  const baseUrl = getBaseUrl();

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

export function getEventJsonLd(event: EventItem) {
  const settings = getSiteSettings();
  const baseUrl = getBaseUrl();

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.shortDescription,
    startDate: event.date,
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
