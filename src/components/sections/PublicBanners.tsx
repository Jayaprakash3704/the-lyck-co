import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { getActiveBanners } from "@/lib/content";
import type { BannerPlacementDb } from "@/types/database.types";

function isSafeHref(url: string | null): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function PublicBanners({
  placement,
}: {
  placement: BannerPlacementDb;
}) {
  const banners = await getActiveBanners(placement);
  if (banners.length === 0) return null;

  if (placement === "global_top") {
    return (
      <div className="border-b border-deep-burgundy-dark bg-deep-burgundy text-soft-white">
        <Container className="py-2.5">
          <div className="flex flex-col items-center justify-center gap-2 text-center text-xs sm:flex-row sm:gap-4 sm:text-sm">
            {banners.map((banner) => (
              <div
                key={banner.id}
                className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1"
              >
                <span className="font-heading font-semibold uppercase tracking-[0.14em] text-warm-champagne">
                  {banner.title}
                </span>
                {banner.description && (
                  <span className="text-soft-white/85">{banner.description}</span>
                )}
                {banner.cta_label && isSafeHref(banner.cta_url) && (
                  <Link
                    href={banner.cta_url}
                    className="inline-flex items-center gap-1 font-heading text-xs font-semibold uppercase tracking-[0.14em] text-warm-champagne underline decoration-warm-champagne/60 underline-offset-4 hover:text-soft-white"
                  >
                    <span>{banner.cta_label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </Container>
      </div>
    );
  }

  return (
    <section className="border-b border-[var(--lyck-border)] bg-warm-champagne-light py-8 sm:py-10">
      <Container>
        <div className="space-y-4">
          {banners.map((banner) => (
            <div
              key={banner.id}
              className="grid items-center gap-6 border border-[var(--lyck-border-strong)] bg-warm-champagne p-6 sm:p-8 lg:grid-cols-12"
            >
              {banner.image_url && isSafeHref(banner.image_url) && (
                <div className="relative aspect-[4/3] overflow-hidden border border-[var(--lyck-border)] bg-warm-champagne-light lg:col-span-4">
                  <Image
                    src={banner.image_url}
                    alt={banner.title}
                    fill
                    unoptimized={banner.image_url.startsWith("http")}
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-contain p-2"
                  />
                </div>
              )}
              <div
                className={
                  banner.image_url && isSafeHref(banner.image_url)
                    ? "lg:col-span-8"
                    : "lg:col-span-12"
                }
              >
                <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-deep-burgundy">
                  Announcement
                </p>
                <h2 className="mt-2 font-heading text-2xl font-bold text-jet-black sm:text-3xl">
                  {banner.title}
                </h2>
                {banner.description && (
                  <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">
                    {banner.description}
                  </p>
                )}
                {banner.cta_label && isSafeHref(banner.cta_url) && (
                  <div className="mt-5">
                    <Link
                      href={banner.cta_url}
                      className="inline-flex items-center gap-1.5 border border-deep-burgundy bg-deep-burgundy px-5 py-2.5 font-heading text-xs font-semibold uppercase tracking-[0.16em] text-soft-white transition-colors hover:bg-deep-burgundy-hover"
                    >
                      <span>{banner.cta_label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
