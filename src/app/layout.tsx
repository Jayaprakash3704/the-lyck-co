import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import { MotionProvider } from "@/components/ui/MotionPrimitives";
import { getSiteSettings } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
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

export async function generateMetadata(): Promise<Metadata> {
  const siteSettings = await getSiteSettings();
  const base = await buildMetadata({
    title: `${siteSettings.companyName} | ${siteSettings.tagline}`,
    description: siteSettings.description,
    path: "/",
    seoLookup: { entityType: "page", entitySlug: "home" },
  });

  return {
    ...base,
    title: {
      default: `${siteSettings.companyName} | ${siteSettings.tagline}`,
      template: `%s | ${siteSettings.companyName}`,
    },
    icons: {
      icon: [
        { url: "/brand/lyck-favicon.png", type: "image/png" },
      ],
      apple: "/brand/lyck-favicon.png",
    },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${manrope.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-warm-champagne text-jet-black">
        <MotionProvider>{children}</MotionProvider>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
