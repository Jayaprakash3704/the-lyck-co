import { ArrowUpRight, Calendar } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { EventLocationLink } from "@/components/events/EventLocationLink";
import type { EventItem } from "@/types/event";

interface EventCardProps {
  event: EventItem;
}

export function EventCard({ event }: EventCardProps) {
  return (
    <article className="group flex h-full flex-col justify-between border border-[var(--lyck-border-strong)] bg-warm-champagne-light">
      <div>
        {event.banner && (
          <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--lyck-border)] bg-warm-champagne">
            <Image
              src={event.banner.src}
              alt={event.banner.alt}
              fill
              unoptimized={event.banner.src.startsWith("http")}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
        )}

        <div className="p-7 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="border border-deep-burgundy/30 bg-warm-champagne px-2.5 py-1 font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-deep-burgundy">
              {event.status}
            </span>
          </div>

          <h3 className="mt-5 font-heading text-2xl font-semibold text-jet-black">
            {event.title}
          </h3>

          <div className="mt-4 space-y-2 text-sm text-ink-muted">
            <p className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-deep-burgundy" aria-hidden="true" />
              <span>{event.date}</span>
            </p>
            <EventLocationLink location={event.location} mapUrl={event.mapUrl} />
          </div>

          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            {event.shortDescription}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--lyck-border)] px-7 py-5 sm:px-8">
        <Link
          href={`/events/${event.slug}`}
          className="inline-flex items-center gap-2 font-heading text-sm font-medium uppercase tracking-[0.08em] text-deep-burgundy transition-colors hover:text-jet-black"
        >
          <span>View Details</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        {event.registrationUrl &&
          (event.status === "upcoming" || event.status === "announced") && (
            <a
              href={event.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-deep-burgundy px-3.5 py-2 font-heading text-xs font-medium uppercase tracking-[0.08em] text-soft-white transition-colors hover:bg-deep-burgundy-hover"
            >
              <span>Register Now</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
      </div>
    </article>
  );
}
