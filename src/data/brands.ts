import type { Brand } from "@/types/brand";

export const brandsData: Brand[] = [
  {
    id: "lyck-events",
    name: "LYCK Events",
    slug: "events",
    shortLabel: "Events",
    tagline: "Turning Plans Into Experiences.",
    description:
      "An events-focused division specializing in planning, organizing, and executing experiences.",
    extendedDescription:
      "LYCK Events is the active experiential division of The LYCK Co., bringing together strategic planning, creative direction, and disciplined coordination to deliver memorable live and brand-led gatherings.",
    status: "published",
    statusLabel: "Active",
    ctaLabel: "Explore LYCK Events",
    services: [
      "event-planning-management",
      "corporate-events",
      "brand-activations",
      "promotional-events",
      "creative-experiences",
      "event-production-coordination",
    ],
    seo: {
      title: "LYCK Events | The LYCK Co.",
      description:
        "Explore LYCK Events, the active events division of The LYCK Co. focused on planning, organizing, and executing meaningful experiences.",
    },
  },
  {
    id: "lyck-digital",
    name: "LYCK Digital",
    slug: "digital",
    shortLabel: "Digital",
    description:
      "A future division focused on digital marketing and brand promotion.",
    status: "coming-soon",
    statusLabel: "Coming Soon",
    ctaLabel: "View Division",
    services: [],
    seo: {
      title: "LYCK Digital — Coming Soon | The LYCK Co.",
      description:
        "LYCK Digital is an upcoming division of The LYCK Co. focused on digital marketing and brand promotion.",
      noIndex: true,
    },
  },
  {
    id: "lyck-media",
    name: "LYCK Media",
    slug: "media",
    shortLabel: "Media",
    description: "A future media and creative division.",
    status: "coming-soon",
    statusLabel: "Coming Soon",
    ctaLabel: "View Division",
    services: [],
    seo: {
      title: "LYCK Media — Coming Soon | The LYCK Co.",
      description:
        "LYCK Media is an upcoming media and creative division of The LYCK Co.",
      noIndex: true,
    },
  },
];
