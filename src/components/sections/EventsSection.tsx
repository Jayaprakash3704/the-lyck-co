import { ArrowRight, Calendar } from "lucide-react";
import { EventCard } from "@/components/events/EventCard";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPagesContent, getUpcomingEvents } from "@/lib/content";

interface EventsSectionProps {
  brandSlug?: string;
}

export async function EventsSection({ brandSlug }: EventsSectionProps) {
  const [pages, allUpcoming] = await Promise.all([
    getPagesContent(),
    getUpcomingEvents(),
  ]);
  const { events: eventsCopy } = pages.home;
  const events = brandSlug
    ? allUpcoming.filter((item) => item.brandSlug === brandSlug)
    : allUpcoming;

  return (
    <section className="border-b border-[var(--lyck-border)] bg-warm-champagne py-20 sm:py-28">
      <Container>
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <FadeIn>
            <SectionHeading
              eyebrow={eventsCopy.eyebrow}
              title={eventsCopy.headline}
            />
          </FadeIn>
          <FadeIn delay={0.1}>
            <Button href={eventsCopy.cta.href} variant="outline" size="md">
              <span>{eventsCopy.cta.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </FadeIn>
        </div>

        {events.length > 0 ? (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event, index) => (
              <FadeIn key={event.id} delay={index * 0.06}>
                <EventCard event={event} />
              </FadeIn>
            ))}
          </div>
        ) : (
          <FadeIn delay={0.1}>
            <div className="mt-12 border border-[var(--lyck-border-strong)] bg-warm-champagne-light p-10 sm:p-14">
              <div className="flex max-w-2xl flex-col gap-4">
                <span className="inline-flex h-10 w-10 items-center justify-center border border-deep-burgundy/30 bg-warm-champagne text-deep-burgundy">
                  <Calendar className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="font-heading text-2xl font-semibold text-jet-black sm:text-3xl">
                  {eventsCopy.emptyStateMessage}
                </p>
                <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
                  Confirmed dates, venues, and experience details will be
                  published here as soon as they are announced.
                </p>
              </div>
            </div>
          </FadeIn>
        )}
      </Container>
    </section>
  );
}
