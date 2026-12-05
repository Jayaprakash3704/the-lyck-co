import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center bg-warm-champagne py-20 sm:py-28">
      <Container>
        <div className="mx-auto max-w-2xl border border-[var(--lyck-border-strong)] bg-warm-champagne-light p-10 text-center sm:p-16">
          <div className="mb-6 flex justify-center">
            <BrandLogo variant="dark" showTagline size="md" />
          </div>
          <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-deep-burgundy">
            404 — Page Not Found
          </p>
          <h1 className="mt-4 font-heading text-4xl font-bold text-jet-black sm:text-5xl">
            This page does not exist.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            The page or division you are looking for may have moved, is not yet
            publicly available, or the address may be incorrect.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button href="/" variant="primary" size="md">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return Home</span>
            </Button>
            <Button href="/contact" variant="outline" size="md">
              Contact Us
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
