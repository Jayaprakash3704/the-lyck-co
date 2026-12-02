import { Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/ContactForm";
import { Container } from "@/components/ui/Container";
import { HeroEntrance } from "@/components/ui/MotionPrimitives";
import {
  getActiveServices,
  getPagesContent,
  getSiteSettings,
  getVisibleBrands,
} from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Contact",
  description:
    "Connect with The LYCK Co. regarding LYCK Events, upcoming divisions, or future collaborations.",
  path: "/contact",
});

export default function ContactPage() {
  const settings = getSiteSettings();
  const { contact: contactCopy } = getPagesContent();
  const divisions = getVisibleBrands();
  const services = getActiveServices();

  const interestOptions = [
    ...divisions.map((division) => ({
      value: `division:${division.slug}`,
      label: `${division.name} (${division.statusLabel})`,
    })),
    ...services.map((service) => ({
      value: `service:${service.slug}`,
      label: `${service.title} (Provisional)`,
    })),
  ];

  const hasApprovedContact = Boolean(
    settings.contact.email || settings.contact.phone || settings.contact.address
  );

  return (
    <>
      <section className="border-b border-[var(--lyck-border)] bg-warm-champagne py-20 sm:py-28">
        <Container>
          <HeroEntrance className="max-w-4xl">
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-deep-burgundy">
              {contactCopy.eyebrow}
            </p>
            <h1 className="mt-4 font-heading text-4xl font-bold leading-[1.06] text-jet-black sm:text-6xl">
              {contactCopy.headline}
            </h1>
            <p className="mt-6 text-base leading-relaxed text-ink-muted sm:text-xl">
              {contactCopy.description}
            </p>
          </HeroEntrance>
        </Container>
      </section>

      <section className="bg-soft-white py-20 sm:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <ContactForm
                enabled={settings.contactFormEnabled}
                phaseOneNotice={contactCopy.phaseOneNotice}
                options={interestOptions}
              />
            </div>

            <aside className="lg:col-span-4">
              <div className="border border-[var(--lyck-border-strong)] bg-deep-burgundy p-8 text-soft-white sm:p-10">
                <p className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-warm-champagne-muted">
                  Direct Channels
                </p>
                <h2 className="mt-3 font-heading text-2xl font-semibold text-soft-white">
                  {settings.companyName}
                </h2>
                <p className="mt-2 text-sm text-warm-champagne/80">
                  {settings.tagline}
                </p>

                {hasApprovedContact ? (
                  <ul className="mt-8 space-y-4 border-t border-soft-white/20 pt-6 text-sm text-warm-champagne">
                    {settings.contact.email && (
                      <li className="flex items-center gap-3">
                        <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <a
                          href={`mailto:${settings.contact.email}`}
                          className="underline underline-offset-4 hover:text-soft-white"
                        >
                          {settings.contact.email}
                        </a>
                      </li>
                    )}
                    {settings.contact.phone && (
                      <li className="flex items-center gap-3">
                        <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <a
                          href={`tel:${settings.contact.phone}`}
                          className="underline underline-offset-4 hover:text-soft-white"
                        >
                          {settings.contact.phone}
                        </a>
                      </li>
                    )}
                    {settings.contact.address && (
                      <li className="flex items-start gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{settings.contact.address}</span>
                      </li>
                    )}
                  </ul>
                ) : (
                  <p className="mt-8 border-t border-soft-white/20 pt-6 text-sm leading-relaxed text-warm-champagne/80">
                    Official business email, phone, and office details will be
                    published here once confirmed by The LYCK Co.
                  </p>
                )}
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
