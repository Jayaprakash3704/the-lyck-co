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
  contactFormEnabled: false,
  contact: {
    email: undefined,
    phone: undefined,
    address: undefined,
  },
  socials: [],
  features: {
    showPortfolio: false,
    showAnnouncements: true,
  },
  logos: {
    dark: {
      src: "/brand/lyck-logo-dark.svg",
      alt: "The LYCK Co. official logo",
      width: 168,
      height: 44,
    },
    light: {
      src: "/brand/lyck-logo-light.svg",
      alt: "The LYCK Co. official logo",
      width: 168,
      height: 44,
    },
  },
};
