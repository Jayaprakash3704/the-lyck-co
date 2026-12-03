import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPagesContent } from "@/lib/content";

export async function WhyLyckSection() {
  const { whyLyck } = (await getPagesContent()).home;

  return (
    <section className="border-b border-[var(--lyck-border)] bg-soft-white py-20 sm:py-28">
      <Container>
        <FadeIn>
          <SectionHeading
            eyebrow={whyLyck.eyebrow}
            title={whyLyck.headline}
          />
        </FadeIn>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {whyLyck.principles.map((principle, index) => (
            <FadeIn key={principle.number} delay={index * 0.05}>
              <div className="flex h-full flex-col border-t-2 border-deep-burgundy pt-6">
                <span className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-deep-burgundy">
                  {principle.number}
                </span>
                <h3 className="mt-4 font-heading text-xl font-semibold text-jet-black">
                  {principle.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  {principle.description}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </Container>
    </section>
  );
}
