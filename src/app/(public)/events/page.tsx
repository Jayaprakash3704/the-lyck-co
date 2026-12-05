import { Calendar } from "lucide-react";
import type { Metadata } from "next";
import { EventCard } from "@/components/events/EventCard";
import { ContactCtaSection } from "@/components/sections/ContactCtaSection";
import { PublicBanners } from "@/components/sections/PublicBanners";
import { Container } from "@/components/ui/Container";
import { FadeIn, HeroEntrance } from "@/components/ui/MotionPrimitives";
import { getPagesContent, getUpcomingEvents } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "Events",
    description:
      "Explore upcoming experiences and events organized by The LYCK Co. and LYCK Events.",
    path: "/events",
    seoLookup: { entityType: "page", entitySlug: "events" },
  });
}

export default async function EventsPage() {
  const [events, pages] = await Promise.all([
    getUpcomingEvents(),
    getPagesContent(),
  ]);
  const eventsCopy = pages.events;

  return (
    <>
      <PublicBanners placement="events" />
      <section className="border-b border-[var(--lyck-border)] bg-warm-champagne py-20 sm:py-28">
        <Container>
          <HeroEntrance className="max-w-4xl">
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-deep-burgundy">
              {eventsCopy.eyebrow}
            </p>
            <h1 className="mt-4 font-heading text-4xl font-bold leading-[1.06] text-jet-black sm:text-6xl">
              {eventsCopy.headline}
            </h1>
            <p className="mt-6 text-base leading-relaxed text-ink-muted sm:text-xl">
              {eventsCopy.description}
            </p>
          </HeroEntrance>
        </Container>
      </section>

      <section className="border-b border-[var(--lyck-border)] bg-soft-white py-20 sm:py-24">
        <Container>
          {events.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event, index) => (
                <FadeIn key={event.id} delay={index * 0.06}>
                  <EventCard event={event} />
                </FadeIn>
              ))}
            </div>
          ) : (
            <FadeIn>
              <div className="border border-[var(--lyck-border-strong)] bg-warm-champagne-light p-10 sm:p-16">
                <div className="max-w-2xl">
                  <span className="inline-flex h-11 w-11 items-center justify-center border border-deep-burgundy/30 bg-warm-champagne text-deep-burgundy">
                    <Calendar className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-6 font-heading text-2xl font-semibold text-jet-black sm:text-3xl">
                    {eventsCopy.emptyStateMessage}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-ink-muted">
                    When official event schedules and locations are confirmed,
                    full details will be published on this page.
                  </p>
                </div>
              </div>
            </FadeIn>
          )}
        </Container>
      </section>

      <ContactCtaSection />
    </>
  );
}
