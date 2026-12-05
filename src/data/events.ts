import type { Announcement, EventItem, PortfolioItem } from "@/types/event";

/**
 * Approved upcoming events.
 * Keep empty until real, client-approved event details are supplied.
 */
export const eventsData: EventItem[] = [];

/**
 * Approved division or company announcements.
 * Keep empty until real announcements are supplied.
 */
export const announcementsData: Announcement[] = [];

/**
 * Approved portfolio assets.
 * Controlled alongside `siteConfig.features.showPortfolio`.
 */
export const portfolioData: PortfolioItem[] = [];
