import type { Metadata } from "next";
import { ContactCtaSection } from "@/components/sections/ContactCtaSection";
import { DivisionsSection } from "@/components/sections/DivisionsSection";
import { WhyLyckSection } from "@/components/sections/WhyLyckSection";
import { Container } from "@/components/ui/Container";
import { FadeIn, HeroEntrance } from "@/components/ui/MotionPrimitives";
import { getPagesContent } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "About Us",
    description:
      "Learn about The LYCK Co., a growing multi-division creative company focused on creativity, strategic planning, execution, and meaningful experiences.",
    path: "/about",
    seoLookup: { entityType: "page", entitySlug: "about" },
  });
}

export default async function AboutPage() {
  const { about, home } = await getPagesContent();

  return (
    <>
      <section className="border-b border-[var(--lyck-border)] bg-warm-champagne py-20 sm:py-28">
        <Container>
          <HeroEntrance className="max-w-4xl">
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-deep-burgundy">
              {about.eyebrow}
            </p>
            <h1 className="mt-4 font-heading text-4xl font-bold leading-[1.06] text-jet-black sm:text-6xl">
              {about.headline}
            </h1>
            <p className="mt-6 text-base leading-relaxed text-ink-muted sm:text-xl">
              {about.intro}
            </p>
          </HeroEntrance>
        </Container>
      </section>

      <section className="border-b border-[var(--lyck-border)] bg-soft-white py-20 sm:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12">
            <FadeIn className="lg:col-span-5">
              <h2 className="font-heading text-2xl font-semibold text-jet-black sm:text-3xl">
                {home.about.headline}
              </h2>
            </FadeIn>
            <FadeIn delay={0.08} className="space-y-6 text-base leading-relaxed text-ink-muted sm:text-lg lg:col-span-7">
              {home.about.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </FadeIn>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {about.pillars.map((pillar, index) => (
              <FadeIn key={pillar.title} delay={index * 0.06}>
                <div className="h-full border border-[var(--lyck-border)] bg-warm-champagne-light p-8">
                  <span className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-deep-burgundy">
                    0{index + 1}
                  </span>
                  <h3 className="mt-4 font-heading text-xl font-semibold text-jet-black">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {pillar.description}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </Container>
      </section>

      <WhyLyckSection />
      <DivisionsSection />
      <ContactCtaSection />
    </>
  );
}
