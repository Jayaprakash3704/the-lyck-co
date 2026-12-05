import { Suspense } from "react";
import { AssetProtection } from "@/components/layout/AssetProtection";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PublicBanners } from "@/components/sections/PublicBanners";
import { mainNavigation } from "@/config/navigation";
import { getSiteSettings, getVisibleBrands } from "@/lib/content";
import { getOrganizationJsonLd } from "@/lib/seo";

async function PublicHeader() {
  const [divisions, settings] = await Promise.all([
    getVisibleBrands(),
    getSiteSettings(),
  ]);

  return (
    <Header
      navigation={mainNavigation}
      divisions={divisions}
      logo={settings.logos.dark}
    />
  );
}

async function PublicOrgJsonLd() {
  const organizationJsonLd = await getOrganizationJsonLd();

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(organizationJsonLd),
      }}
    />
  );
}

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="lyck-public-shell flex min-h-full flex-1 flex-col">
      <AssetProtection />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-deep-burgundy focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-soft-white"
      >
        Skip to main content
      </a>
      <Suspense fallback={null}>
        <PublicBanners placement="global_top" />
      </Suspense>
      <Suspense fallback={<div className="h-20 border-b border-[var(--lyck-border)] bg-warm-champagne" />}>
        <PublicHeader />
      </Suspense>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Suspense fallback={<div className="h-64 bg-jet-black" />}>
        <Footer />
      </Suspense>
      <Suspense fallback={null}>
        <PublicOrgJsonLd />
      </Suspense>
    </div>
  );
}
