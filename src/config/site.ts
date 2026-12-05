import type { SiteSettings } from "@/types/site";

export const siteConfig: SiteSettings = {
  companyName: "The LYCK Co.",
  legalName: "The LYCK Co.",
  tagline: "Turning Plans Into Experiences.",
  description:
    "The LYCK Co. brings ideas, creativity, and execution together to create meaningful experiences through events, digital solutions, and innovative brand initiatives.",
  productionDomain: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  allowIndexing: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true",
  privacyPolicyUrl: undefined,
  privacyNotice:
    "We collect your contact details solely to respond to your enquiry or review your application. We do not sell or share your personal information with third parties for marketing.",
  contactFormEnabled: true,
  contact: {
    email: "thelyckco@gmail.com",
    phone: "+91 7010377731",
    secondaryPhone: "+91 7010667500",
    address: "Masakalipalayam, Uppilipalayam, Coimbatore - 641 004.",
    mapUrl:
      process.env.NEXT_PUBLIC_MAP_URL ||
      "https://maps.app.goo.gl/iSUJpZ63dnqrHYAGA?g_st=ac",
  },
  socials: [
    {
      platform: "instagram",
      label: "@lyck.events",
      url: "https://www.instagram.com/lyck.events/",
    },
  ],
  features: {
    showPortfolio: false,
    showAnnouncements: true,
  },
  logos: {
    dark: {
      src: "/brand/lyck-logo-compact.webp",
      alt: "The LYCK Co. official logo",
      width: 640,
      height: 321,
    },
    light: {
      src: "/brand/lyck-logo-full.webp",
      alt: "The LYCK Co. official logo",
      width: 800,
      height: 486,
    },
  },
};
