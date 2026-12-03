import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { getPagesContent } from "@/lib/content";

export async function ContactCtaSection() {
  const { contactCta } = (await getPagesContent()).home;

  return (
    <section className="bg-deep-burgundy py-20 text-soft-white sm:py-28">
      <Container>
        <FadeIn>
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-warm-champagne-muted">
                {contactCta.eyebrow}
              </p>
              <h2 className="mt-4 font-heading text-3xl font-semibold leading-[1.08] text-soft-white sm:text-5xl lg:text-6xl">
                {contactCta.headline}
              </h2>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-warm-champagne/85 sm:text-lg">
                {contactCta.description}
              </p>
            </div>

            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <Button href={contactCta.cta.href} variant="champagne" size="lg">
                <span>{contactCta.cta.label}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
