export const pagesContent = {
  home: {
    hero: {
      eyebrow: "The LYCK Co.",
      headline: "Turning Plans Into Experiences.",
      description:
        "The LYCK Co. brings ideas, creativity, and execution together to create meaningful experiences through events, digital solutions, and innovative brand initiatives.",
      primaryCta: {
        label: "Explore Our Services",
        href: "/services",
      },
      secondaryCta: {
        label: "Let's Talk",
        href: "/contact",
      },
      video: undefined as { src: string; poster?: string } | undefined,
    },
    about: {
      eyebrow: "About The LYCK Co.",
      headline: "A growing multi-division creative company built around execution.",
      paragraphs: [
        "The LYCK Co. unites creative direction, strategic planning, and disciplined delivery under one parent house. Rather than treating ideas and execution as separate steps, we build cohesive experiences from the ground up.",
        "Beginning with our active events division and expanding into digital and media initiatives, our focus remains constant: thoughtful preparation, refined presentation, and experiences that resonate.",
      ],
      cta: {
        label: "About Us",
        href: "/about",
      },
    },
    divisions: {
      eyebrow: "Our Business Divisions",
      headline: "Focused divisions. One shared standard.",
      description:
        "Each division within The LYCK Co. is structured to specialize deeply while upholding a unified creative and operational standard.",
    },
    services: {
      eyebrow: "Our Services",
      headline: "Capabilities shaped around the experience.",
      description:
        "Our core experiential offerings are structured through LYCK Events, with future digital and media capabilities in development.",
      provisionalNotice:
        "Provisional service framework — subject to final client confirmation.",
      cta: {
        label: "View All Services",
        href: "/services",
      },
    },
    events: {
      eyebrow: "Upcoming Events",
      headline: "Experiences on the horizon.",
      emptyStateMessage:
        "Something exciting is in the works. Stay tuned for our upcoming experiences.",
      cta: {
        label: "View Events Calendar",
        href: "/events",
      },
    },
    portfolio: {
      eyebrow: "Portfolio & Experiences",
      headline: "Selected work and live moments.",
      description:
        "A curated look at environments, gatherings, and brand experiences delivered by The LYCK Co.",
    },
    whyLyck: {
      eyebrow: "Why The LYCK Co.",
      headline: "Principles that guide every plan we turn into reality.",
      principles: [
        {
          number: "01",
          title: "Creative Thinking",
          description:
            "Original concepts grounded in clarity, purpose, and contemporary taste rather than templates.",
        },
        {
          number: "02",
          title: "Thoughtful Planning",
          description:
            "Structured preparation that anticipates details early and aligns every stakeholder.",
        },
        {
          number: "03",
          title: "Attention to Detail",
          description:
            "Careful refinement across visual language, atmosphere, pacing, and guest touchpoints.",
        },
        {
          number: "04",
          title: "Seamless Execution",
          description:
            "Calm, reliable coordination from early concepting through final on-site delivery.",
        },
        {
          number: "05",
          title: "Meaningful Experiences",
          description:
            "Work designed to leave a lasting, genuine impression on the people who attend and engage.",
        },
      ],
    },
    contactCta: {
      eyebrow: "Start a Project",
      headline: "Have something in mind? Let's make it happen.",
      description:
        "Whether you are planning an upcoming gathering, brand activation, or future collaboration, we would love to hear what you are building.",
      cta: {
        label: "Start a Conversation",
        href: "/contact",
      },
    },
  },
  about: {
    eyebrow: "About Us",
    headline: "Creativity, planning, and execution under one roof.",
    intro:
      "The LYCK Co. is a multi-division creative company dedicated to turning ambitious plans into well-crafted experiences.",
    pillars: [
      {
        title: "Strategic Clarity",
        description:
          "Every engagement begins with understanding the objective, the audience, and the atmosphere required to make it memorable.",
      },
      {
        title: "Multi-Division Vision",
        description:
          "Structured with LYCK Events as our active foundation, alongside upcoming divisions in LYCK Digital and LYCK Media.",
      },
      {
        title: "Execution Discipline",
        description:
          "Great concepts only matter when they land cleanly. We treat logistics, pacing, and presentation with equal rigor.",
      },
    ],
  },
  careers: {
    eyebrow: "Careers",
    headline: "Build experiences with us.",
    description:
      "We value thoughtful planners, creative thinkers, and detail-oriented collaborators across our growing divisions.",
    emptyStateMessage:
      "There are no current openings. Please check back for future opportunities.",
  },
  services: {
    eyebrow: "Our Services",
    headline: "Capabilities shaped around the experience.",
    description:
      "Our core experiential offerings are structured through LYCK Events, with future digital and media capabilities in development.",
    provisionalNotice:
      "Provisional service framework — subject to final client confirmation.",
  },
  events: {
    eyebrow: "Upcoming Events",
    headline: "Experiences on the horizon.",
    description:
      "Verified upcoming experiences, showcases, and announcements from The LYCK Co. and LYCK Events.",
    emptyStateMessage:
      "Something exciting is in the works. Stay tuned for our upcoming experiences.",
  },
  contact: {
    eyebrow: "Contact",
    headline: "Let's start a conversation.",
    description:
      "Share what you are planning or which division you are looking to collaborate with.",
    phaseOneNotice:
      "Online enquiry submission is temporarily paused. Please reach us directly via phone or email.",
  },
} as const;
