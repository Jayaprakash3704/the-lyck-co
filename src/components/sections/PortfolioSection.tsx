import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPagesContent, getPortfolioItems } from "@/lib/content";

interface PortfolioSectionProps {
  brandSlug?: string;
}

export async function PortfolioSection({ brandSlug }: PortfolioSectionProps) {
  const items = await getPortfolioItems(brandSlug);
  if (items.length === 0) {
    return null;
  }

  const { portfolio } = (await getPagesContent()).home;

  return (
    <section className="border-b border-[var(--lyck-border)] bg-soft-white py-20 sm:py-28">
      <Container>
        <FadeIn>
          <SectionHeading
            eyebrow={portfolio.eyebrow}
            title={portfolio.headline}
            description={portfolio.description}
          />
        </FadeIn>

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <FadeIn key={item.id} delay={index * 0.06}>
              <article className="border border-[var(--lyck-border)] bg-warm-champagne-light">
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--lyck-border)]">
                  <Image
                    src={item.image.src}
                    alt={item.image.alt}
                    fill
                    unoptimized={item.image.src.startsWith("http")}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-6">
                  {item.category && (
                    <p className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-deep-burgundy">
                      {item.category}
                    </p>
                  )}
                  <h3 className="mt-2 font-heading text-xl font-semibold text-jet-black">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </Container>
    </section>
  );
}
