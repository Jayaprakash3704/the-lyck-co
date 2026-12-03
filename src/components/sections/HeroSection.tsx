import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HeroEntrance } from "@/components/ui/MotionPrimitives";
import { getPagesContent } from "@/lib/content";

export async function HeroSection() {
  const { hero } = (await getPagesContent()).home;

  return (
    <section className="relative overflow-hidden border-b border-[var(--lyck-border)] bg-warm-champagne">
      {hero.video?.src && (
        <video
          autoPlay
          muted
          loop
          playsInline
          poster={hero.video.poster}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
        >
          <source src={hero.video.src} type="video/mp4" />
        </video>
      )}

      <Container className="relative py-16 sm:py-24 lg:py-28">
        <div className="grid items-end gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <HeroEntrance>
              <p className="mb-5 inline-flex items-center gap-3 font-heading text-xs font-semibold uppercase tracking-[0.24em] text-deep-burgundy">
                <span className="h-px w-8 bg-deep-burgundy" aria-hidden="true" />
                {hero.eyebrow}
              </p>
              <h1 className="font-heading text-4xl font-bold leading-[1.04] tracking-tight text-jet-black sm:text-6xl lg:text-[4.5rem]">
                {hero.headline}
              </h1>
            </HeroEntrance>

            <HeroEntrance delay={0.1}>
              <p className="mt-7 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-xl">
                {hero.description}
              </p>
            </HeroEntrance>

            <HeroEntrance delay={0.18}>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Button href={hero.primaryCta.href} variant="primary" size="lg">
                  <span>{hero.primaryCta.label}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  href={hero.secondaryCta.href}
                  variant="outline"
                  size="lg"
                >
                  {hero.secondaryCta.label}
                </Button>
              </div>
            </HeroEntrance>
          </div>

          <div className="lg:col-span-4">
            <HeroEntrance delay={0.22}>
              <div className="relative border border-deep-burgundy bg-deep-burgundy p-8 text-soft-white sm:p-10">
                <div
                  className="mb-10 flex items-center justify-between border-b border-soft-white/20 pb-4 text-xs uppercase tracking-[0.2em] text-warm-champagne"
                  aria-hidden="true"
                >
                  <span>Multi-Division House</span>
                  <span>01</span>
                </div>
                <p className="font-heading text-2xl font-medium leading-snug text-warm-champagne">
                  Ideas, creativity, and execution aligned for meaningful
                  moments.
                </p>
                <div className="mt-8 grid grid-cols-3 gap-3 border-t border-soft-white/20 pt-5 text-xs uppercase tracking-wider text-soft-white/80">
                  <div>
                    <span className="block font-heading text-sm font-semibold text-warm-champagne">
                      Events
                    </span>
                    <span className="mt-0.5 block text-[11px] text-soft-white/65">
                      Active
                    </span>
                  </div>
                  <div>
                    <span className="block font-heading text-sm font-semibold text-soft-white">
                      Digital
                    </span>
                    <span className="mt-0.5 block text-[11px] text-soft-white/65">
                      Upcoming
                    </span>
                  </div>
                  <div>
                    <span className="block font-heading text-sm font-semibold text-soft-white">
                      Media
                    </span>
                    <span className="mt-0.5 block text-[11px] text-soft-white/65">
                      Upcoming
                    </span>
                  </div>
                </div>
              </div>
            </HeroEntrance>
          </div>
        </div>
      </Container>
    </section>
  );
}
