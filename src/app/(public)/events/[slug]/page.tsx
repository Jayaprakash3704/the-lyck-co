import { ArrowLeft, ArrowUpRight, Calendar } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventLocationLink } from "@/components/events/EventLocationLink";
import { ContactCtaSection } from "@/components/sections/ContactCtaSection";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HeroEntrance } from "@/components/ui/MotionPrimitives";
import { getAllEvents, getEventBySlug } from "@/lib/content";
import { buildMetadata, getEventJsonLd } from "@/lib/seo";

export async function generateStaticParams() {
  const events = await getAllEvents();
  if (events.length === 0) {
    return [{ slug: "_empty" }];
  }
  return events.map((event) => ({
    slug: event.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    return buildMetadata({
      title: "Event Not Found",
      description: "The requested event could not be found.",
      noIndex: true,
    });
  }

  return buildMetadata({
    title: event.seo.title,
    description: event.seo.description,
    path: `/events/${event.slug}`,
    noIndex: event.seo.noIndex,
    ogImage: event.banner?.src,
    seoLookup: { entityType: "event", entitySlug: event.slug },
  });
}

async function EventDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const eventJsonLd = await getEventJsonLd(event);

  return (
    <>
      <section className="border-b border-[var(--lyck-border)] bg-warm-champagne py-16 sm:py-24">
        <Container>
          <HeroEntrance className="max-w-4xl">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 font-heading text-xs font-semibold uppercase tracking-[0.2em] text-deep-burgundy transition-colors hover:text-jet-black"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Events</span>
            </Link>

            <div className="mt-6">
              <span className="border border-deep-burgundy/30 bg-warm-champagne-light px-3 py-1 font-heading text-xs font-semibold uppercase tracking-[0.16em] text-deep-burgundy">
                {event.status}
              </span>
            </div>

            <h1 className="mt-5 font-heading text-4xl font-bold leading-[1.08] text-jet-black sm:text-5xl">
              {event.title}
            </h1>

            <div className="mt-6 flex flex-wrap gap-6 text-sm text-ink-muted sm:text-base">
              <p className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-deep-burgundy" aria-hidden="true" />
                <span>{event.date}</span>
              </p>
              <EventLocationLink location={event.location} mapUrl={event.mapUrl} />
            </div>

            {event.registrationUrl &&
              (event.status === "upcoming" || event.status === "announced") && (
                <div className="mt-8">
                  <Button
                    href={event.registrationUrl}
                    external
                    variant="primary"
                    size="md"
                  >
                    <span>Register Now</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              )}
          </HeroEntrance>
        </Container>
      </section>

      <section className="border-b border-[var(--lyck-border)] bg-soft-white py-16 sm:py-24">
        <Container>
          {event.banner && (
            <div className="relative mb-12 aspect-[16/10] max-h-[540px] w-full overflow-hidden border border-[var(--lyck-border)] bg-warm-champagne">
              <Image
                src={event.banner.src}
                alt={event.banner.alt}
                fill
                priority
                unoptimized={event.banner.src.startsWith("http")}
                sizes="(max-width: 1200px) 100vw, 1280px"
                className="object-contain p-3"
              />
            </div>
          )}

          <div className="max-w-3xl space-y-6 text-base leading-relaxed text-ink-muted sm:text-lg">
            <p>{event.fullDescription}</p>
          </div>
        </Container>
      </section>

      <ContactCtaSection />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(eventJsonLd),
        }}
      />
    </>
  );
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-warm-champagne" />}>
      <EventDetailContent params={params} />
    </Suspense>
  );
}
