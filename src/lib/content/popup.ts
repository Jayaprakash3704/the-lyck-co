import type { BannerRow, EventRow } from "@/types/database.types";
import type { EventPromoPopupData, PopupFrequency } from "@/types/event";

export function formatEventDateIST(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "long",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatEventDateRangeIST(
  startsAtIso: string,
  endsAtIso?: string | null
): string {
  const startFormatted = formatEventDateIST(startsAtIso);
  if (!endsAtIso) return startFormatted;

  try {
    const startDate = new Date(startsAtIso);
    const endDate = new Date(endsAtIso);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return startFormatted;
    }

    const dayKeyFormatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    if (dayKeyFormatter.format(startDate) === dayKeyFormatter.format(endDate)) {
      const timeFormatter = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        timeStyle: "short",
      });
      return `${startFormatted} – ${timeFormatter.format(endDate)}`;
    }

    return `${startFormatted} – ${formatEventDateIST(endsAtIso)}`;
  } catch {
    return startFormatted;
  }
}

export function isSafeBannerHref(
  url: string | null | undefined
): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getEventExpiryTimestamp(
  event: Pick<EventRow, "starts_at" | "ends_at">
): number {
  const iso = event.ends_at || event.starts_at;
  return new Date(iso).getTime();
}

export function isEventExpired(
  event: Pick<EventRow, "starts_at" | "ends_at">,
  nowMs: number = Date.now()
): boolean {
  const expiryMs = getEventExpiryTimestamp(event);
  if (Number.isNaN(expiryMs)) return true;
  return expiryMs < nowMs;
}

export function isEventActiveForPopup(
  event: EventRow | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!event) return false;
  if (event.publication_status !== "published") return false;
  if (event.event_status !== "upcoming") return false;
  return !isEventExpired(event, nowMs);
}

export function isPopupScheduleActive(
  banner: Pick<BannerRow, "is_active" | "starts_at" | "ends_at">,
  nowMs: number = Date.now()
): boolean {
  if (!banner.is_active) return false;
  if (banner.starts_at) {
    const startsMs = new Date(banner.starts_at).getTime();
    if (!Number.isNaN(startsMs) && startsMs > nowMs) return false;
  }
  if (banner.ends_at) {
    const endsMs = new Date(banner.ends_at).getTime();
    if (!Number.isNaN(endsMs) && endsMs < nowMs) return false;
  }
  return true;
}

export function isPopupDataCurrentlyValid(
  popup: EventPromoPopupData,
  nowMs: number = Date.now()
): boolean {
  if (popup.startsAt) {
    const startsMs = new Date(popup.startsAt).getTime();
    if (!Number.isNaN(startsMs) && startsMs > nowMs) return false;
  }
  if (popup.endsAt) {
    const endsMs = new Date(popup.endsAt).getTime();
    if (!Number.isNaN(endsMs) && endsMs < nowMs) return false;
  }
  const eventExpiry = new Date(popup.eventEndsAt || popup.eventStartsAt).getTime();
  if (Number.isNaN(eventExpiry) || eventExpiry < nowMs) return false;
  return true;
}

export function getPopupHiddenReason(
  banner: BannerRow,
  linkedEvent: EventRow | undefined,
  nowMs: number = Date.now()
): string | null {
  if (!banner.is_active) return "Popup is disabled.";
  if (banner.starts_at && new Date(banner.starts_at).getTime() > nowMs) {
    return "Popup start time has not been reached yet.";
  }
  if (banner.ends_at && new Date(banner.ends_at).getTime() < nowMs) {
    return "Popup has expired.";
  }
  if (!linkedEvent) {
    return "No valid linked event found.";
  }
  if (linkedEvent.publication_status === "draft") {
    return "Linked event is still in Draft status.";
  }
  if (linkedEvent.publication_status === "archived") {
    return "Linked event is archived.";
  }
  if (linkedEvent.event_status === "cancelled") {
    return "Linked event is cancelled.";
  }
  if (linkedEvent.event_status !== "upcoming") {
    return `Linked event status is "${linkedEvent.event_status}".`;
  }
  if (isEventExpired(linkedEvent, nowMs)) {
    return "Linked event date has expired.";
  }
  return null;
}

export function resolveEventPopupFromPair(
  banner: BannerRow,
  event: EventRow
): EventPromoPopupData {
  const rawCtaLabel = banner.cta_label?.trim() || null;
  const rawCtaUrl = banner.cta_url?.trim() || null;
  let resolvedCtaUrl: string | null = null;

  if (rawCtaLabel) {
    if (isSafeBannerHref(rawCtaUrl)) {
      resolvedCtaUrl = rawCtaUrl;
    } else if (
      rawCtaLabel.toLowerCase().includes("register") &&
      isSafeBannerHref(event.registration_url)
    ) {
      resolvedCtaUrl = event.registration_url;
    } else {
      resolvedCtaUrl = `/events/${event.slug}`;
    }
  }

  const rawImage = banner.image_url?.trim() || event.cover_image_url?.trim() || null;
  const safeImageUrl = isSafeBannerHref(rawImage) ? rawImage : null;
  const frequency: PopupFrequency =
    banner.display_frequency === "once_per_day" ||
    banner.display_frequency === "every_visit"
      ? banner.display_frequency
      : "once_per_session";

  return {
    id: banner.id,
    eventId: event.id,
    title: banner.title?.trim() || event.title,
    description: banner.description?.trim() || event.short_description,
    imageUrl: safeImageUrl,
    imageAlt: banner.title?.trim() || event.title,
    eventTitle: event.title,
    eventDate: formatEventDateRangeIST(event.starts_at, event.ends_at),
    eventStartsAt: event.starts_at,
    eventEndsAt: event.ends_at,
    eventVenue: event.venue ? `${event.venue}, ${event.location}` : event.location,
    eventMapUrl: event.map_url?.trim() || null,
    eventSlug: event.slug,
    ctaLabel: rawCtaLabel,
    ctaUrl: resolvedCtaUrl,
    startsAt: banner.starts_at,
    endsAt: banner.ends_at,
    frequency,
    updatedAt: banner.updated_at,
  };
}

const POPUP_STORAGE_PREFIX = "lyck_event_popup_dismissed";
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function getPopupStorageKey(
  popup: Pick<EventPromoPopupData, "id" | "eventId">
): string {
  return `${POPUP_STORAGE_PREFIX}:${popup.id}:${popup.eventId}`;
}

export function shouldShowPopupForFrequency(
  key: string,
  frequency: PopupFrequency,
  nowMs: number = Date.now(),
  storage?: {
    sessionStorage?: Pick<Storage, "getItem">;
    localStorage?: Pick<Storage, "getItem">;
  }
): boolean {
  if (frequency === "every_visit") {
    return true;
  }

  const sess =
    storage?.sessionStorage ??
    (typeof window !== "undefined" ? window.sessionStorage : undefined);
  const local =
    storage?.localStorage ??
    (typeof window !== "undefined" ? window.localStorage : undefined);

  try {
    if (frequency === "once_per_session") {
      return sess?.getItem(key) !== "1";
    }

    if (frequency === "once_per_day") {
      const raw = local?.getItem(key);
      if (!raw) return true;
      const dismissedAt = Number(raw);
      if (Number.isNaN(dismissedAt)) return true;
      return nowMs - dismissedAt >= ONE_DAY_MS;
    }
  } catch {
    return true;
  }

  return true;
}

export function markPopupDismissed(
  key: string,
  frequency: PopupFrequency,
  nowMs: number = Date.now(),
  storage?: {
    sessionStorage?: Pick<Storage, "setItem">;
    localStorage?: Pick<Storage, "setItem">;
  }
): void {
  if (frequency === "every_visit") {
    return;
  }

  const sess =
    storage?.sessionStorage ??
    (typeof window !== "undefined" ? window.sessionStorage : undefined);
  const local =
    storage?.localStorage ??
    (typeof window !== "undefined" ? window.localStorage : undefined);

  try {
    if (frequency === "once_per_session") {
      sess?.setItem(key, "1");
      return;
    }

    if (frequency === "once_per_day") {
      local?.setItem(key, String(nowMs));
    }
  } catch {
    // Ignore storage quota/privacy mode errors
  }
}

export function resolveActiveEventPopup(
  banners: BannerRow[],
  events: EventRow[],
  nowMs: number = Date.now()
): EventPromoPopupData | null {
  const eventsById = new Map(events.map((ev) => [ev.id, ev]));

  const candidates = banners
    .filter(
      (b) => b.placement === "homepage_popup" && isPopupScheduleActive(b, nowMs)
    )
    .sort((a, b) => {
      if (a.display_order !== b.display_order) {
        return a.display_order - b.display_order;
      }
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });

  for (const banner of candidates) {
    if (!banner.event_id) continue;
    const ev = eventsById.get(banner.event_id);
    if (!ev || !isEventActiveForPopup(ev, nowMs)) continue;
    return resolveEventPopupFromPair(banner, ev);
  }

  return null;
}
