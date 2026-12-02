import type { Service } from "@/types/service";

/**
 * PROVISIONAL SERVICES DATA — CLIENT APPROVAL REQUIRED
 *
 * The service categories below are provisional placeholders aligned with Phase 1
 * planning. Do not present unconfirmed categories as verified capabilities on
 * final production launch until approved by The LYCK Co.
 */
export const servicesData: Service[] = [
  {
    id: "srv-event-planning",
    title: "Event Planning & Management",
    slug: "event-planning-management",
    brandSlug: "events",
    summary:
      "End-to-end planning frameworks designed to take concepts from initial brief through structured execution.",
    details:
      "Provisional scope covering timeline architecture, vendor alignment, guest flow, and on-ground coordination.",
    approvalStatus: "provisional",
  },
  {
    id: "srv-corporate-events",
    title: "Corporate Events",
    slug: "corporate-events",
    brandSlug: "events",
    summary:
      "Structured corporate gatherings, leadership forums, and company milestones tailored to brand standards.",
    details:
      "Provisional scope covering venue staging, program flow, and stakeholder experience.",
    approvalStatus: "provisional",
  },
  {
    id: "srv-brand-activations",
    title: "Brand Activations",
    slug: "brand-activations",
    brandSlug: "events",
    summary:
      "Tactile, in-person brand moments crafted to spark audience connection and lasting recall.",
    details:
      "Provisional scope covering experiential concepts, spatial storytelling, and audience engagement.",
    approvalStatus: "provisional",
  },
  {
    id: "srv-promotional-events",
    title: "Promotional Events",
    slug: "promotional-events",
    brandSlug: "events",
    summary:
      "Launch moments and promotional showcases built to introduce products, campaigns, and initiatives.",
    details:
      "Provisional scope covering launch staging, experiential touchpoints, and promotional coordination.",
    approvalStatus: "provisional",
  },
  {
    id: "srv-creative-experiences",
    title: "Creative Experiences",
    slug: "creative-experiences",
    brandSlug: "events",
    summary:
      "Curated experiential concepts that blend atmosphere, narrative, and intentional design.",
    details:
      "Provisional scope covering thematic direction, guest journey design, and sensory details.",
    approvalStatus: "provisional",
  },
  {
    id: "srv-event-production",
    title: "Event Production & Coordination",
    slug: "event-production-coordination",
    brandSlug: "events",
    summary:
      "Disciplined technical, logistical, and on-site execution ensuring every element runs seamlessly.",
    details:
      "Provisional scope covering production schedules, staging logistics, and run-of-show management.",
    approvalStatus: "provisional",
  },
  {
    id: "srv-future-digital",
    title: "Digital Marketing & Brand Promotion",
    slug: "digital-marketing-future",
    brandSlug: "digital",
    summary:
      "Planned capability under LYCK Digital. Not currently active during Phase 1.",
    approvalStatus: "future",
  },
  {
    id: "srv-future-media",
    title: "Media & Creative Production",
    slug: "media-creative-future",
    brandSlug: "media",
    summary:
      "Planned capability under LYCK Media. Not currently active during Phase 1.",
    approvalStatus: "future",
  },
];
