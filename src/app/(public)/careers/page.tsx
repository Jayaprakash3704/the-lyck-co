import { Briefcase } from "lucide-react";
import type { Metadata } from "next";
import { CareerApplicationForm } from "@/components/forms/CareerApplicationForm";
import { ContactCtaSection } from "@/components/sections/ContactCtaSection";
import { Container } from "@/components/ui/Container";
import { FadeIn, HeroEntrance } from "@/components/ui/MotionPrimitives";
import { getJobs, getPagesContent, getSiteSettings } from "@/lib/content";
import { getTurnstileSiteKey } from "@/lib/security/turnstile";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "Careers",
    description:
      "Explore career opportunities at The LYCK Co. across events, digital, and media divisions.",
    path: "/careers",
    seoLookup: { entityType: "page", entitySlug: "careers" },
  });
}

export default async function CareersPage() {
  const [{ careers }, jobs, settings] = await Promise.all([
    getPagesContent(),
    getJobs(),
    getSiteSettings(),
  ]);
  const turnstileSiteKey = getTurnstileSiteKey();

  return (
    <>
      <section className="border-b border-[var(--lyck-border)] bg-warm-champagne py-20 sm:py-28">
        <Container>
          <HeroEntrance className="max-w-4xl">
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-deep-burgundy">
              {careers.eyebrow}
            </p>
            <h1 className="mt-4 font-heading text-4xl font-bold leading-[1.06] text-jet-black sm:text-6xl">
              {careers.headline}
            </h1>
            <p className="mt-6 text-base leading-relaxed text-ink-muted sm:text-xl">
              {careers.description}
            </p>
          </HeroEntrance>
        </Container>
      </section>

      <section className="border-b border-[var(--lyck-border)] bg-soft-white py-20 sm:py-24">
        <Container>
          {jobs.length > 0 ? (
            <div className="divide-y divide-[var(--lyck-border)] border-y border-[var(--lyck-border)]">
              {jobs.map((job) => (
                <article key={job.id} className="py-8">
                  <div className="grid gap-4 sm:grid-cols-12 sm:items-center">
                    <div className="sm:col-span-5">
                      <p className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-deep-burgundy">
                        {job.division}
                      </p>
                      <h2 className="mt-1 font-heading text-2xl font-semibold text-jet-black">
                        {job.title}
                      </h2>
                    </div>
                    <div className="text-sm text-ink-muted sm:col-span-4">
                      <p>{job.location}</p>
                      <p>{job.employmentType}</p>
                    </div>
                    <div className="sm:col-span-3 sm:text-right">
                      <span className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-deep-burgundy">
                        Open Role
                      </span>
                    </div>
                  </div>
                  <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-muted">
                    {job.summary}
                  </p>
                  <div className="mt-4">
                    <CareerApplicationForm
                      jobId={job.id}
                      jobTitle={job.title}
                      privacyNotice={settings.privacyNotice}
                      turnstileSiteKey={turnstileSiteKey}
                    />
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <FadeIn>
              <div className="border border-[var(--lyck-border-strong)] bg-warm-champagne-light p-10 sm:p-16">
                <div className="max-w-2xl">
                  <span className="inline-flex h-11 w-11 items-center justify-center border border-deep-burgundy/30 bg-warm-champagne text-deep-burgundy">
                    <Briefcase className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-6 font-heading text-2xl font-semibold text-jet-black sm:text-3xl">
                    {careers.emptyStateMessage}
                  </h2>
                </div>
              </div>
            </FadeIn>
          )}
        </Container>
      </section>

      <ContactCtaSection />
    </>
  );
}
