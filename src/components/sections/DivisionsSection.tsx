import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPagesContent, getVisibleBrands } from "@/lib/content";
import { cn } from "@/lib/utils";

export async function DivisionsSection() {
  const [pages, brands] = await Promise.all([
    getPagesContent(),
    getVisibleBrands(),
  ]);
  const { divisions } = pages.home;

  return (
    <section
      id="divisions"
      className="border-b border-[var(--lyck-border)] bg-warm-champagne py-20 sm:py-28"
    >
      <Container>
        <FadeIn>
          <SectionHeading
            eyebrow={divisions.eyebrow}
            title={divisions.headline}
            description={divisions.description}
          />
        </FadeIn>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {brands.map((brand, index) => {
            const isPublished = brand.status === "published";
            const href =
              brand.status === "external" && brand.externalUrl
                ? brand.externalUrl
                : `/brands/${brand.slug}`;

            return (
              <FadeIn key={brand.id} delay={index * 0.08}>
                <Link
                  href={href}
                  className={cn(
                    "group flex h-full flex-col justify-between border p-8 transition-colors duration-200 sm:p-10",
                    isPublished
                      ? "border-deep-burgundy bg-deep-burgundy text-soft-white hover:bg-deep-burgundy-dark"
                      : "border-[var(--lyck-border-strong)] bg-warm-champagne-light text-jet-black hover:border-deep-burgundy"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span
                        className={cn(
                          "font-heading text-xs font-semibold uppercase tracking-[0.2em]",
                          isPublished
                            ? "text-warm-champagne/80"
                            : "text-ink-muted"
                        )}
                      >
                        0{index + 1}
                      </span>
                      <span
                        className={cn(
                          "border px-3 py-1 font-heading text-[11px] font-semibold uppercase tracking-[0.16em]",
                          isPublished
                            ? "border-warm-champagne/40 bg-warm-champagne/10 text-warm-champagne"
                            : "border-[var(--lyck-border-strong)] text-deep-burgundy"
                        )}
                      >
                        {brand.statusLabel}
                      </span>
                    </div>

                    <h3
                      className={cn(
                        "mt-8 font-heading text-2xl font-semibold sm:text-3xl",
                        isPublished ? "text-soft-white" : "text-jet-black"
                      )}
                    >
                      {brand.name}
                    </h3>

                    <p
                      className={cn(
                        "mt-4 text-sm leading-relaxed sm:text-base",
                        isPublished
                          ? "text-warm-champagne/85"
                          : "text-ink-muted"
                      )}
                    >
                      {brand.description}
                    </p>
                  </div>

                  <div
                    className={cn(
                      "mt-10 flex items-center justify-between border-t pt-5 font-heading text-sm font-medium uppercase tracking-[0.08em]",
                      isPublished
                        ? "border-soft-white/20 text-warm-champagne"
                        : "border-[var(--lyck-border)] text-deep-burgundy"
                    )}
                  >
                    <span>{brand.ctaLabel}</span>
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </FadeIn>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
