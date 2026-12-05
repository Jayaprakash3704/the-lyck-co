import { ArrowUpRight, MapPin } from "lucide-react";
import { cn, getMapHref } from "@/lib/utils";

interface EventLocationLinkProps {
  location: string;
  mapUrl?: string | null;
  className?: string;
}

/**
 * Displays an event's venue/location with a Google Maps link matching the footer pattern.
 */
export function EventLocationLink({
  location,
  mapUrl,
  className,
}: EventLocationLinkProps) {
  const mapHref = getMapHref(location, mapUrl ?? undefined);

  if (!mapHref) {
    return (
      <p className={cn("flex items-start gap-2", className)}>
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-deep-burgundy" aria-hidden="true" />
        <span>{location}</span>
      </p>
    );
  }

  return (
    <a
      href={mapHref}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group/map inline-flex items-start gap-2 transition-colors hover:text-deep-burgundy",
        className
      )}
    >
      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-deep-burgundy" aria-hidden="true" />
      <span>
        <span className="block">{location}</span>
        <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-deep-burgundy underline underline-offset-4 group-hover/map:text-jet-black">
          View on Map
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </span>
      </span>
    </a>
  );
}
