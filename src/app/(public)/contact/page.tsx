import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/forms/ContactForm";
import { Container } from "@/components/ui/Container";
import { HeroEntrance } from "@/components/ui/MotionPrimitives";
import { SocialIcon } from "@/components/ui/SocialIcon";
import {
  getActiveServices,
  getPagesContent,
  getSiteSettings,
  getVisibleBrands,
} from "@/lib/content";
import { getTurnstileSiteKey } from "@/lib/security/turnstile";
import { buildMetadata } from "@/lib/seo";
import { getMapHref } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "Contact",
    description:
      "Connect with The LYCK Co. regarding LYCK Events, upcoming divisions, or future collaborations.",
    path: "/contact",
    seoLookup: { entityType: "page", entitySlug: "contact" },
  });
}

async function ContactContent() {
  const [settings, pages, divisions, services] = await Promise.all([
    getSiteSettings(),
    getPagesContent(),
    getVisibleBrands(),
    getActiveServices(),
  ]);
  const contactCopy = pages.contact;
  const turnstileSiteKey = getTurnstileSiteKey();

  const interestOptions = [
    ...divisions.map((division) => ({
      value: `division:${division.slug}`,
      label: `${division.name} (${division.statusLabel})`,
    })),
    ...services.map((service) => ({
      value: `service:${service.slug}`,
      label: `${service.title}`,
    })),
  ];

  const hasApprovedContact = Boolean(
    settings.contact.email ||
      settings.contact.phone ||
      settings.contact.secondaryPhone ||
      settings.contact.address ||
      settings.socials.length > 0
  );
  const mapHref = getMapHref(settings.contact.address, settings.contact.mapUrl);

  const rawDisabledNotice =
    "disabledNotice" in contactCopy && typeof contactCopy.disabledNotice === "string"
      ? contactCopy.disabledNotice
      : "phaseOneNotice" in contactCopy && typeof contactCopy.phaseOneNotice === "string"
        ? contactCopy.phaseOneNotice
        : "Online enquiry submission is temporarily paused. Please reach us directly via phone or email.";

  const disabledNotice = rawDisabledNotice;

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
                disabledNotice={disabledNotice}
                privacyNotice={settings.privacyNotice}
                turnstileSiteKey={turnstileSiteKey}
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
                          href={`tel:${settings.contact.phone.replace(/\s+/g, "")}`}
                          className="underline underline-offset-4 hover:text-soft-white"
                        >
                          {settings.contact.phone}
                        </a>
                      </li>
                    )}
                    {settings.contact.secondaryPhone && (
                      <li className="flex items-center gap-3">
                        <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <a
                          href={`tel:${settings.contact.secondaryPhone.replace(/\s+/g, "")}`}
                          className="underline underline-offset-4 hover:text-soft-white"
                        >
                          {settings.contact.secondaryPhone}
                        </a>
                      </li>
                    )}
                    {settings.contact.address && (
                      <li className="flex items-start gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        {mapHref ? (
                          <a
                            href={mapHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group space-y-1 hover:text-soft-white"
                          >
                            <span className="block">{settings.contact.address}</span>
                            <span className="inline-flex items-center gap-1 text-xs text-warm-champagne/80 underline underline-offset-4 group-hover:text-soft-white">
                              Open in Google Maps
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </span>
                          </a>
                        ) : (
                          <span>{settings.contact.address}</span>
                        )}
                      </li>
                    )}
                    {settings.socials.map((social) => (
                      <li key={social.platform} className="flex items-center gap-3">
                        <SocialIcon platform={social.platform} className="h-4 w-4 shrink-0" />
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-4 hover:text-soft-white"
                        >
                          {social.label}
                        </a>
                      </li>
                    ))}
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

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-warm-champagne" />}>
      <ContactContent />
    </Suspense>
  );
}
