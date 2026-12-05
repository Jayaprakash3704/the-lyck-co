import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HeroEntrance } from "@/components/ui/MotionPrimitives";
import type { Brand } from "@/types/brand";

interface BrandComingSoonViewProps {
  brand: Brand;
}

export function BrandComingSoonView({ brand }: BrandComingSoonViewProps) {
  return (
    <section className="flex min-h-[70vh] items-center bg-warm-champagne py-20 sm:py-28">
      <Container>
        <HeroEntrance className="mx-auto max-w-2xl border border-[var(--lyck-border-strong)] bg-warm-champagne-light p-10 text-center sm:p-16">
          <div className="mb-6 flex justify-center">
            <BrandLogo variant="dark" showTagline size="md" />
          </div>
          <span className="inline-block border border-deep-burgundy/30 bg-warm-champagne px-4 py-1.5 font-heading text-xs font-semibold uppercase tracking-[0.2em] text-deep-burgundy">
            Coming Soon
          </span>

          <h1 className="mt-6 font-heading text-4xl font-bold text-jet-black sm:text-5xl">
            {brand.name}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">
            {brand.name} is an upcoming division of The LYCK Co. We will share
            more details when it launches.
          </p>

          <div className="mt-10 flex justify-center">
            <Button href="/" variant="outline" size="md">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to The LYCK Co.</span>
            </Button>
          </div>
        </HeroEntrance>
      </Container>
    </section>
  );
}
