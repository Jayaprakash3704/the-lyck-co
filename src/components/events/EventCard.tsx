import { ArrowUpRight, Calendar, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { EventItem } from "@/types/event";

interface EventCardProps {
  event: EventItem;
}

export function EventCard({ event }: EventCardProps) {
  return (
    <article className="group flex h-full flex-col justify-between border border-[var(--lyck-border-strong)] bg-warm-champagne-light">
      <div>
        {event.banner && (
          <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--lyck-border)] bg-deep-burgundy">
            <Image
              src={event.banner.src}
              alt={event.banner.alt}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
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
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-deep-burgundy" aria-hidden="true" />
              <span>{event.location}</span>
            </p>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            {event.shortDescription}
          </p>
        </div>
      </div>

      <div className="border-t border-[var(--lyck-border)] px-7 py-5 sm:px-8">
        <Link
          href={`/events/${event.slug}`}
          className="inline-flex items-center gap-2 font-heading text-sm font-medium uppercase tracking-[0.08em] text-deep-burgundy transition-colors hover:text-jet-black"
        >
          <span>View Details</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
