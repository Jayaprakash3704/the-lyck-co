import type { MediaAsset, PageMetadata } from "./site";

export type EventStatus = "upcoming" | "announced" | "completed" | "cancelled";

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  brandSlug: string;
  date: string;
  location: string;
  shortDescription: string;
  fullDescription: string;
  status: EventStatus;
  banner?: MediaAsset;
  highlights?: string[];
  seo: PageMetadata;
}

export interface Announcement {
  id: string;
  title: string;
  brandSlug: string;
  date: string;
  summary: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  brandSlug: string;
  description: string;
  category?: string;
  image: MediaAsset;
}
