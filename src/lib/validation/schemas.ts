import { z } from "zod";

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const phoneRegex = /^[+]?[0-9\s()-]{7,20}$/;

export const safeOptionalUrl = z
  .string()
  .trim()
  .optional()
  .nullable()
  .refine(
    (val) => !val || val.startsWith("/") || /^https:\/\//i.test(val),
    "URL must start with https:// or /"
  );

export const safeHttpsOnlyUrl = z
  .string()
  .trim()
  .optional()
  .nullable()
  .refine(
    (val) => !val || /^https:\/\//i.test(val),
    "External URL must start with https://"
  );

export const enquirySubmissionSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(160),
  phone: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || phoneRegex.test(val),
      "Please enter a valid phone number."
    ),
  interest: z.string().trim().max(160).optional(),
  subject: z.string().trim().max(180).optional(),
  message: z
    .string()
    .trim()
    .min(10, "Please share a few details (at least 10 characters).")
    .max(3000, "Message must be 3000 characters or fewer."),
  turnstileToken: z.string().min(1, "Verification is required."),
});

export const applicationSubmissionSchema = z.object({
  jobId: z.string().uuid("Invalid job reference."),
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Valid email address is required.").max(160),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Valid phone number is required."),
  coverLetter: z.string().trim().max(3000).optional(),
  turnstileToken: z.string().min(1, "Verification is required."),
});

export const brandSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().regex(slugRegex, "Slug must be lowercase kebab-case."),
  short_label: z.string().trim().min(1).max(60),
  tagline: z.string().trim().max(180).optional().nullable(),
  short_description: z.string().trim().min(5).max(400),
  description: z.string().trim().min(5).max(2000),
  extended_description: z.string().trim().max(4000).optional().nullable(),
  logo_url: safeOptionalUrl,
  cover_image_url: safeOptionalUrl,
  status: z.enum(["draft", "coming_soon", "published", "external"]),
  status_label: z.string().trim().min(1).max(40),
  cta_label: z.string().trim().min(1).max(60),
  external_url: safeHttpsOnlyUrl,
  display_order: z.coerce.number().int().min(0).max(999),
  seo_title: z.string().trim().max(160).optional().nullable(),
  seo_description: z.string().trim().max(320).optional().nullable(),
  no_index: z.boolean().default(false),
});

export const serviceSchema = z.object({
  id: z.string().uuid().optional(),
  brand_id: z.string().uuid(),
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().regex(slugRegex, "Slug must be lowercase kebab-case."),
  short_description: z.string().trim().min(5).max(400),
  description: z.string().trim().max(3000).optional().nullable(),
  image_url: safeOptionalUrl,
  icon: z.string().trim().max(60).optional().nullable(),
  display_order: z.coerce.number().int().min(0).max(999),
  is_featured: z.boolean().default(false),
  approval_status: z.enum(["approved", "provisional", "future"]),
  status: z.enum(["draft", "published", "archived"]),
});

export const eventSchema = z.object({
  id: z.string().uuid().optional(),
  brand_id: z.string().uuid(),
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().regex(slugRegex, "Slug must be lowercase kebab-case."),
  short_description: z.string().trim().min(5).max(400),
  description: z.string().trim().min(5).max(5000),
  cover_image_url: safeOptionalUrl,
  venue: z.string().trim().max(180).default(""),
  location: z.string().trim().min(2).max(180),
  starts_at: z.string().min(1),
  ends_at: z.string().optional().nullable(),
  registration_url: safeHttpsOnlyUrl,
  map_url: safeHttpsOnlyUrl,
  event_status: z.enum(["upcoming", "completed", "cancelled", "postponed"]),
  publication_status: z.enum(["draft", "published", "archived"]),
  is_featured: z.boolean().default(false),
  seo_title: z.string().trim().max(160).optional().nullable(),
  seo_description: z.string().trim().max(320).optional().nullable(),
});

export const bannerSchema = z
  .object({
    id: z.string().uuid().optional(),
    title: z.string().trim().min(2).max(160),
    description: z.string().trim().max(500).optional().nullable(),
    image_url: safeOptionalUrl,
    cta_label: z.string().trim().max(60).optional().nullable(),
    cta_url: safeOptionalUrl,
    placement: z.enum([
      "global_top",
      "homepage_hero",
      "division",
      "events",
      "homepage_popup",
    ]),
    starts_at: z.string().optional().nullable(),
    ends_at: z.string().optional().nullable(),
    display_order: z.coerce.number().int().min(0).max(999),
    is_active: z.boolean().default(true),
    event_id: z.string().uuid().optional().nullable(),
    display_frequency: z
      .enum(["once_per_session", "once_per_day", "every_visit"])
      .default("once_per_session"),
  })
  .superRefine((val, ctx) => {
    if (val.placement === "homepage_popup" && !val.event_id) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["event_id"],
        message: "Please select an upcoming event for the promotional popup.",
      });
    }
    if (val.starts_at && val.ends_at) {
      const start = new Date(val.starts_at).getTime();
      const end = new Date(val.ends_at).getTime();
      if (!Number.isNaN(start) && !Number.isNaN(end) && end < start) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["ends_at"],
          message: "Expiry date must be after the start date.",
        });
      }
    }
  });

export const announcementSchema = z.object({
  id: z.string().uuid().optional(),
  brand_id: z.string().uuid().optional().nullable(),
  title: z.string().trim().min(2).max(160),
  summary: z.string().trim().min(5).max(1000),
  cta_label: z.string().trim().max(60).optional().nullable(),
  cta_url: safeOptionalUrl,
  starts_at: z.string().optional().nullable(),
  expires_at: z.string().optional().nullable(),
  status: z.enum(["draft", "published", "archived"]),
});

export const jobSchema = z.object({
  id: z.string().uuid().optional(),
  brand_id: z.string().uuid().optional().nullable(),
  title: z.string().trim().min(2).max(140),
  slug: z.string().trim().regex(slugRegex, "Slug must be lowercase kebab-case."),
  department: z.string().trim().max(100).default(""),
  location: z.string().trim().min(2).max(120),
  employment_type: z.string().trim().min(2).max(60),
  description: z.string().trim().min(10).max(5000),
  requirements: z.string().trim().max(4000).default(""),
  application_deadline: z.string().optional().nullable(),
  status: z.enum(["draft", "published", "closed", "archived"]),
});

export const siteSettingsSchema = z.object({
  company_name: z.string().trim().min(2).max(120),
  legal_name: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(200),
  description: z.string().trim().min(10).max(1000),
  primary_phone: z.string().trim().max(40),
  secondary_phone: z.string().trim().max(40),
  email: z.string().trim().email().max(160),
  address: z.string().trim().max(400),
  instagram_url: safeHttpsOnlyUrl,
  instagram_handle: z.string().trim().max(80),
  footer_note: z.string().trim().max(240),
  privacy_notice: z.string().trim().max(1000),
  contact_form_enabled: z.boolean(),
  show_portfolio: z.boolean(),
  show_announcements: z.boolean(),
  default_seo_title: z.string().trim().max(160),
  default_seo_description: z.string().trim().max(320),
  allow_indexing: z.boolean(),
});

export const seoMetadataSchema = z.object({
  id: z.string().uuid().optional(),
  entity_type: z.enum(["page", "brand", "event", "service"]),
  entity_slug: z.string().trim().min(1).max(120),
  meta_title: z.string().trim().max(160).optional().nullable(),
  meta_description: z.string().trim().max(320).optional().nullable(),
  og_title: z.string().trim().max(160).optional().nullable(),
  og_image: safeOptionalUrl,
  canonical_override: safeHttpsOnlyUrl,
  no_index: z.boolean().default(false),
});
