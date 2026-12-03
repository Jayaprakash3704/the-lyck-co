import type { Metadata } from "next";
import Link from "next/link";
import { ContactCtaSection } from "@/components/sections/ContactCtaSection";
import { Container } from "@/components/ui/Container";
import { FadeIn, HeroEntrance } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getActiveServices, getPagesContent, getServices } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "Services",
    description:
      "Explore provisional service capabilities across The LYCK Co. and LYCK Events, plus upcoming digital and media divisions.",
    path: "/services",
    seoLookup: { entityType: "page", entitySlug: "services" },
  });
}

export default async function ServicesPage() {
  const [activeServices, allServices, pages] = await Promise.all([
    getActiveServices(),
    getServices(),
    getPagesContent(),
  ]);
  const futureServices = allServices.filter(
    (s) => s.approvalStatus === "future"
  );
  const { services: servicesCopy } = pages.home;

  return (
    <>
      <section className="border-b border-[var(--lyck-border)] bg-warm-champagne py-20 sm:py-28">
        <Container>
          <HeroEntrance className="max-w-4xl">
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-deep-burgundy">
              {servicesCopy.eyebrow}
            </p>
            <h1 className="mt-4 font-heading text-4xl font-bold leading-[1.06] text-jet-black sm:text-6xl">
              {servicesCopy.headline}
            </h1>
            <p className="mt-6 text-base leading-relaxed text-ink-muted sm:text-xl">
              {servicesCopy.description}
            </p>
            <p className="mt-8 inline-block border border-[var(--lyck-border-strong)] bg-warm-champagne-light px-4 py-2 font-heading text-xs font-medium uppercase tracking-[0.14em] text-deep-burgundy">
              {servicesCopy.provisionalNotice}
            </p>
          </HeroEntrance>
        </Container>
      </section>

      <section className="border-b border-[var(--lyck-border)] bg-soft-white py-20 sm:py-24">
        <Container>
          <FadeIn>
            <SectionHeading
              eyebrow="LYCK Events"
              title="Provisional Experiential & Event Services"
              description="These categories represent our proposed Phase 1 event service scope and remain subject to final client sign-off."
            />
          </FadeIn>

          {activeServices.length > 0 ? (
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {activeServices.map((service, index) => (
                <FadeIn key={service.id} delay={index * 0.05}>
                  <div className="flex h-full flex-col justify-between border border-[var(--lyck-border)] bg-warm-champagne-light p-8">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-deep-burgundy">
                          0{index + 1}
                        </span>
                        <span className="border border-deep-burgundy/25 px-2.5 py-0.5 font-heading text-[10px] font-semibold uppercase tracking-[0.15em] text-deep-burgundy">
                          {service.approvalStatus}
                        </span>
                      </div>
                      <h3 className="mt-5 font-heading text-2xl font-semibold text-jet-black">
                        {service.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                        {service.summary}
                      </p>
                      {service.details && (
                        <p className="mt-4 border-t border-[var(--lyck-border)] pt-4 text-xs leading-relaxed text-ink-muted/85">
                          {service.details}
                        </p>
                      )}
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          ) : (
            <div className="mt-10 border border-[var(--lyck-border)] bg-warm-champagne-light p-8 text-ink-muted">
              Service offerings are currently being updated.
            </div>
          )}
        </Container>
      </section>

      {futureServices.length > 0 && (
        <section className="border-b border-[var(--lyck-border)] bg-warm-champagne py-20 sm:py-24">
          <Container>
            <FadeIn>
              <SectionHeading
                eyebrow="Upcoming Divisions"
                title="Future Capabilities"
                description="Digital marketing and media services are planned for future divisions and are not yet active."
              />
            </FadeIn>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {futureServices.map((service, index) => (
                <FadeIn key={service.id} delay={index * 0.06}>
                  <div className="border border-[var(--lyck-border-strong)] bg-warm-champagne-light p-8">
                    <span className="inline-block border border-deep-burgundy/30 bg-warm-champagne px-3 py-1 font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-deep-burgundy">
                      Coming Soon
                    </span>
                    <h3 className="mt-5 font-heading text-2xl font-semibold text-jet-black">
                      {service.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                      {service.summary}
                    </p>
                    <Link
                      href={`/brands/${service.brandSlug}`}
                      className="mt-6 inline-block font-heading text-xs font-semibold uppercase tracking-[0.16em] text-deep-burgundy underline underline-offset-4"
                    >
                      View Division Status
                    </Link>
                  </div>
                </FadeIn>
              ))}
            </div>
          </Container>
        </section>
      )}

      <ContactCtaSection />
    </>
  );
}
