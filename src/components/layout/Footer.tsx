import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import { CurrentYear } from "@/components/ui/CurrentYear";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { footerQuickLinks } from "@/config/navigation";
import { getSiteSettings, getVisibleBrands } from "@/lib/content";
import { getMapHref } from "@/lib/utils";

export async function Footer() {
  const settings = await getSiteSettings();
  const divisions = await getVisibleBrands();
  const hasContactInfo = Boolean(
    settings.contact.email ||
      settings.contact.phone ||
      settings.contact.secondaryPhone ||
      settings.contact.address
  );
  const hasSocials = settings.socials.length > 0;
  const mapHref = getMapHref(settings.contact.address, settings.contact.mapUrl);

  return (
    <footer className="border-t border-[var(--lyck-border-light)] bg-jet-black text-soft-white">
      <Container className="py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center"
              aria-label={`${settings.companyName} Home`}
            >
              <BrandLogo variant="light" showTagline size="lg" logo={settings.logos.light} />
            </Link>
            <p className="mt-5 font-heading text-lg font-medium text-warm-champagne">
              {settings.tagline}
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-soft-white/75">
              {settings.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h2 className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-warm-champagne">
                Navigation
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerQuickLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-soft-white/80 transition-colors hover:text-warm-champagne"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-warm-champagne">
                Divisions
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {divisions.map((division) => (
                  <li key={division.id}>
                    <Link
                      href={`/brands/${division.slug}`}
                      className="text-soft-white/80 transition-colors hover:text-warm-champagne"
                    >
                      {division.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {(hasContactInfo || hasSocials) && (
              <div>
                <h2 className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-warm-champagne">
                  Connect
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm text-soft-white/80">
                  {settings.contact.email && (
                    <li>
                      <a
                        href={`mailto:${settings.contact.email}`}
                        className="inline-flex items-center gap-2 transition-colors hover:text-warm-champagne"
                      >
                        <Mail className="h-4 w-4 shrink-0 text-warm-champagne/80" aria-hidden="true" />
                        <span>{settings.contact.email}</span>
                      </a>
                    </li>
                  )}
                  {settings.contact.phone && (
                    <li>
                      <a
                        href={`tel:${settings.contact.phone.replace(/\s+/g, "")}`}
                        className="inline-flex items-center gap-2 transition-colors hover:text-warm-champagne"
                      >
                        <Phone className="h-4 w-4 shrink-0 text-warm-champagne/80" aria-hidden="true" />
                        <span>{settings.contact.phone}</span>
                      </a>
                    </li>
                  )}
                  {settings.contact.secondaryPhone && (
                    <li>
                      <a
                        href={`tel:${settings.contact.secondaryPhone.replace(/\s+/g, "")}`}
                        className="inline-flex items-center gap-2 transition-colors hover:text-warm-champagne"
                      >
                        <Phone className="h-4 w-4 shrink-0 text-warm-champagne/80" aria-hidden="true" />
                        <span>{settings.contact.secondaryPhone}</span>
                      </a>
                    </li>
                  )}
                  {settings.contact.address && (
                    <li>
                      {mapHref ? (
                        <a
                          href={mapHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-start gap-2 transition-colors hover:text-warm-champagne"
                        >
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-warm-champagne/80" aria-hidden="true" />
                          <span>
                            <span className="block">{settings.contact.address}</span>
                            <span className="mt-1 inline-flex items-center gap-1 text-xs text-warm-champagne/80 underline underline-offset-4">
                              View on Map
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </span>
                          </span>
                        </a>
                      ) : (
                        settings.contact.address
                      )}
                    </li>
                  )}
                  {settings.socials.map((social) => (
                    <li key={social.platform}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 transition-colors hover:text-warm-champagne"
                      >
                        <SocialIcon platform={social.platform} className="h-4 w-4 shrink-0 text-warm-champagne" />
                        <span>{social.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-soft-white/15 pt-8 text-xs text-soft-white/65 sm:flex-row sm:items-center">
          <p>
            &copy;{" "}
            <Suspense fallback={<span>2026</span>}>
              <CurrentYear />
            </Suspense>{" "}
            {settings.legalName.replace(/\.+$/, "")}. All rights reserved.
          </p>

          <div className="flex items-center gap-6">
            {settings.privacyPolicyUrl && (
              <Link
                href={settings.privacyPolicyUrl}
                className="transition-colors hover:text-warm-champagne"
              >
                Privacy Policy
              </Link>
            )}
          </div>
        </div>
      </Container>
    </footer>
  );
}
