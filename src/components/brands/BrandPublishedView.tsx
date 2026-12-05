import { ArrowLeft, Bell } from "lucide-react";
import Link from "next/link";
import { ContactCtaSection } from "@/components/sections/ContactCtaSection";
import { EventsSection } from "@/components/sections/EventsSection";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { PublicBanners } from "@/components/sections/PublicBanners";
import { Container } from "@/components/ui/Container";
import { FadeIn, HeroEntrance } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  getAnnouncementsByBrand,
  getPagesContent,
  getServicesByBrand,
} from "@/lib/content";
import type { Brand } from "@/types/brand";

interface BrandPublishedViewProps {
  brand: Brand;
}

export async function BrandPublishedView({ brand }: BrandPublishedViewProps) {
  const [brandServices, announcements, pages] = await Promise.all([
    getServicesByBrand(brand.slug),
    getAnnouncementsByBrand(brand.slug),
    getPagesContent(),
  ]);
  const services = brandServices.filter((s) => s.approvalStatus !== "future");
  const { provisionalNotice } = pages.home.services;

  return (
    <>
      <PublicBanners placement="division" />
      <section className="border-b border-[var(--lyck-border)] bg-deep-burgundy py-20 text-soft-white sm:py-28">
        <Container>
          <HeroEntrance>
            <Link
              href="/#divisions"
              className="inline-flex items-center gap-2 font-heading text-xs font-semibold uppercase tracking-[0.2em] text-warm-champagne-muted transition-colors hover:text-warm-champagne"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Our Divisions</span>
            </Link>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <span className="border border-warm-champagne/40 bg-warm-champagne/10 px-3 py-1 font-heading text-xs font-semibold uppercase tracking-[0.16em] text-warm-champagne">
                {brand.statusLabel}
              </span>
              {brand.tagline && (
                <span className="font-heading text-xs uppercase tracking-[0.18em] text-soft-white/75">
                  {brand.tagline}
                </span>
              )}
            </div>

            <h1 className="mt-6 font-heading text-4xl font-bold leading-[1.06] text-soft-white sm:text-6xl">
              {brand.name}
            </h1>

            <p className="mt-6 max-w-3xl text-base leading-relaxed text-warm-champagne/90 sm:text-xl">
              {brand.extendedDescription ?? brand.description}
            </p>
          </HeroEntrance>
        </Container>
      </section>

      <section className="border-b border-[var(--lyck-border)] bg-soft-white py-20 sm:py-24">
        <Container>
          <FadeIn>
            <SectionHeading
              eyebrow="Division Capabilities"
              title={`${brand.name} Services`}
              description="Structured experiential capabilities designed around planning, staging, and seamless execution."
            />
            <p className="mt-6 inline-block border border-[var(--lyck-border-strong)] bg-warm-champagne px-3.5 py-1.5 font-heading text-xs font-medium uppercase tracking-[0.12em] text-deep-burgundy">
              {provisionalNotice}
            </p>
          </FadeIn>

          {services.length > 0 ? (
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service, index) => (
                <FadeIn key={service.id} delay={index * 0.05}>
                  <div className="flex h-full flex-col justify-between border border-[var(--lyck-border)] bg-warm-champagne-light p-8">
                    <div>
                      <span className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-deep-burgundy">
                        0{index + 1}
                      </span>
                      <h3 className="mt-4 font-heading text-xl font-semibold text-jet-black">
                        {service.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                        {service.summary}
                      </p>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          ) : (
            <div className="mt-10 border border-[var(--lyck-border)] bg-warm-champagne-light p-8 text-ink-muted">
              Service details for this division will be published soon.
            </div>
          )}
        </Container>
      </section>

      <EventsSection brandSlug={brand.slug} />

      <section className="border-b border-[var(--lyck-border)] bg-soft-white py-16 sm:py-20">
        <Container>
          <FadeIn>
            <SectionHeading
              eyebrow="Updates"
              title="Division Announcements"
            />
          </FadeIn>

          {announcements.length > 0 ? (
            <div className="mt-10 divide-y divide-[var(--lyck-border)] border-y border-[var(--lyck-border)]">
              {announcements.map((item) => (
                <div
                  key={item.id}
                  className="grid gap-3 py-6 sm:grid-cols-12 sm:items-baseline"
                >
                  <p className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-deep-burgundy sm:col-span-3">
                    {item.date}
                  </p>
                  <div className="sm:col-span-9">
                    <h3 className="font-heading text-lg font-semibold text-jet-black">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      {item.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-8 flex items-center gap-4 border border-[var(--lyck-border)] bg-warm-champagne-light p-6 text-sm text-ink-muted">
              <Bell className="h-4 w-4 shrink-0 text-deep-burgundy" aria-hidden="true" />
              <span>
                No new announcements at this time. Updates from {brand.name}{" "}
                will appear here as they are released.
              </span>
            </div>
          )}
        </Container>
      </section>

      <PortfolioSection brandSlug={brand.slug} />

      <ContactCtaSection />
    </>
  );
}
