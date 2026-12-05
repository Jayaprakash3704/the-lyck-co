import type { MediaAsset, PageMetadata } from "./site";

export type EventStatus = "upcoming" | "announced" | "completed" | "cancelled";
export type PopupFrequency = "once_per_session" | "once_per_day" | "every_visit";

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  brandSlug: string;
  date: string;
  startsAt?: string;
  endsAt?: string;
  venue?: string;
  location: string;
  shortDescription: string;
  fullDescription: string;
  registrationUrl?: string;
  mapUrl?: string;
  status: EventStatus;
  banner?: MediaAsset;
  highlights?: string[];
  seo: PageMetadata;
}

export interface EventPromoPopupData {
  id: string;
  eventId: string;
  title: string;
  description: string;
  imageUrl: string | null;
  imageAlt: string;
  eventTitle: string;
  eventDate: string;
  eventStartsAt: string;
  eventEndsAt: string | null;
  eventVenue: string;
  eventMapUrl: string | null;
  eventSlug: string;
  ctaLabel: string | null;
  ctaUrl: string | null;
  startsAt: string | null;
  endsAt: string | null;
  frequency: PopupFrequency;
  updatedAt: string;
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
