import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getActiveServices, getPagesContent } from "@/lib/content";

export async function ServicesSection() {
  const [pages, activeServices] = await Promise.all([
    getPagesContent(),
    getActiveServices(),
  ]);
  const { services } = pages.home;

  return (
    <section className="border-b border-[var(--lyck-border)] bg-soft-white py-20 sm:py-28">
      <Container>
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <FadeIn>
            <SectionHeading
              eyebrow={services.eyebrow}
              title={services.headline}
              description={services.description}
            />
          </FadeIn>
          <FadeIn delay={0.1}>
            <Button href={services.cta.href} variant="outline" size="md">
              <span>{services.cta.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </FadeIn>
        </div>

        <FadeIn delay={0.1}>
          <p className="mt-8 inline-block border border-[var(--lyck-border-strong)] bg-warm-champagne px-3.5 py-1.5 font-heading text-xs font-medium uppercase tracking-[0.12em] text-deep-burgundy">
            {services.provisionalNotice}
          </p>
        </FadeIn>

        {activeServices.length > 0 ? (
          <div className="mt-10 divide-y divide-[var(--lyck-border)] border-y border-[var(--lyck-border)]">
            {activeServices.map((service, index) => (
              <FadeIn key={service.id} delay={index * 0.04}>
                <div className="grid gap-4 py-7 sm:grid-cols-12 sm:items-baseline sm:gap-6">
                  <div className="sm:col-span-1">
                    <span className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-deep-burgundy">
                      0{index + 1}
                    </span>
                  </div>
                  <div className="sm:col-span-5">
                    <h3 className="font-heading text-xl font-semibold text-jet-black sm:text-2xl">
                      {service.title}
                    </h3>
                  </div>
                  <div className="sm:col-span-6">
                    <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
                      {service.summary}
                    </p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        ) : (
          <div className="mt-10 border border-[var(--lyck-border)] bg-warm-champagne-light p-8 text-ink-muted">
            Service details are currently being finalized.
          </div>
        )}
      </Container>
    </section>
  );
}
