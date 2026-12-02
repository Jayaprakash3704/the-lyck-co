import { siteConfig } from "@/config/site";
import { brandsData } from "@/data/brands";
import {
  announcementsData,
  eventsData,
  portfolioData,
} from "@/data/events";
import { jobsData } from "@/data/jobs";
import { pagesContent } from "@/data/pages";
import { servicesData } from "@/data/services";
import type { Brand } from "@/types/brand";
import type { Announcement, EventItem, PortfolioItem } from "@/types/event";
import type { Job } from "@/types/job";
import type { Service } from "@/types/service";
import type { SiteSettings } from "@/types/site";

export function getSiteSettings(): SiteSettings {
  return siteConfig;
}

export function getPagesContent() {
  return pagesContent;
}

export function getBrands(): Brand[] {
  return brandsData;
}

export function getVisibleBrands(): Brand[] {
  return brandsData.filter((brand) => brand.status !== "draft");
}

export function getPublishedBrands(): Brand[] {
  return brandsData.filter((brand) => brand.status === "published");
}

export function getBrandBySlug(slug: string): Brand | undefined {
  return brandsData.find((brand) => brand.slug === slug);
}

export function getServices(): Service[] {
  return servicesData;
}

export function getActiveServices(): Service[] {
  return servicesData.filter((service) => service.approvalStatus !== "future");
}

export function getServicesByBrand(brandSlug: string): Service[] {
  return servicesData.filter((service) => service.brandSlug === brandSlug);
}

export function getUpcomingEvents(): EventItem[] {
  return eventsData.filter(
    (event) => event.status === "upcoming" || event.status === "announced"
  );
}

export function getAllEvents(): EventItem[] {
  return eventsData;
}

export function getEventBySlug(slug: string): EventItem | undefined {
  return eventsData.find((event) => event.slug === slug);
}

export function getAnnouncementsByBrand(brandSlug: string): Announcement[] {
  if (!siteConfig.features.showAnnouncements) {
    return [];
  }
  return announcementsData.filter((item) => item.brandSlug === brandSlug);
}

export function getPortfolioItems(brandSlug?: string): PortfolioItem[] {
  if (!siteConfig.features.showPortfolio) {
    return [];
  }
  if (!brandSlug) {
    return portfolioData;
  }
  return portfolioData.filter((item) => item.brandSlug === brandSlug);
}

export function getJobs(): Job[] {
  return jobsData.filter((job) => job.status === "open");
}
