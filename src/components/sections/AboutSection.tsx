import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPagesContent } from "@/lib/content";

export async function AboutSection() {
  const { about } = (await getPagesContent()).home;

  return (
    <section className="border-b border-[var(--lyck-border)] bg-soft-white py-20 sm:py-28">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <FadeIn className="lg:col-span-5">
            <SectionHeading eyebrow={about.eyebrow} title={about.headline} />
          </FadeIn>

          <FadeIn delay={0.1} className="lg:col-span-7 lg:pt-2">
            <div className="space-y-6 text-base leading-relaxed text-ink-muted sm:text-lg">
              {about.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-9">
              <Button href={about.cta.href} variant="outline" size="md">
                <span>{about.cta.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </FadeIn>
        </div>
      </Container>
    </section>
  );
}
