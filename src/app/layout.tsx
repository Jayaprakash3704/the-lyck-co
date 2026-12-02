import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MotionProvider } from "@/components/ui/MotionPrimitives";
import { mainNavigation } from "@/config/navigation";
import { getSiteSettings, getVisibleBrands } from "@/lib/content";
import { buildMetadata, getOrganizationJsonLd } from "@/lib/seo";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const siteSettings = getSiteSettings();

export const metadata: Metadata = {
  ...buildMetadata({
    title: `${siteSettings.companyName} | ${siteSettings.tagline}`,
    description: siteSettings.description,
    path: "/",
  }),
  title: {
    default: `${siteSettings.companyName} | ${siteSettings.tagline}`,
    template: `%s | ${siteSettings.companyName}`,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const divisions = getVisibleBrands();
  const organizationJsonLd = getOrganizationJsonLd();

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${manrope.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-warm-champagne text-jet-black">
        <MotionProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-deep-burgundy focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-soft-white"
          >
            Skip to main content
          </a>
          <Header navigation={mainNavigation} divisions={divisions} />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </MotionProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
      </body>
    </html>
  );
}
