export type AdminRole = "super_admin" | "editor";

export type BrandStatusDb = "draft" | "coming_soon" | "published" | "external";
export type PageStatusDb = "draft" | "published";
export type ServiceApprovalStatusDb = "approved" | "provisional" | "future";
export type ServiceStatusDb = "draft" | "published" | "archived";
export type EventStatusDb = "upcoming" | "completed" | "cancelled" | "postponed";
export type EventPublicationStatusDb = "draft" | "published" | "archived";
export type MediaBucketDb = "website-media" | "draft-media" | "resumes";
export type BannerPlacementDb =
  | "global_top"
  | "homepage_hero"
  | "division"
  | "events"
  | "homepage_popup";
export type PopupFrequencyDb =
  | "once_per_session"
  | "once_per_day"
  | "every_visit";
export type AnnouncementStatusDb = "draft" | "published" | "archived";
export type EnquiryStatusDb =
  | "new"
  | "contacted"
  | "in_progress"
  | "resolved"
  | "archived";
export type JobStatusDb = "draft" | "published" | "closed" | "archived";
export type ApplicationStatusDb =
  | "received"
  | "shortlisted"
  | "interviewing"
  | "selected"
  | "rejected"
  | "archived";
export type SeoEntityTypeDb = "page" | "brand" | "event" | "service";

export interface AdminProfileRow {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SiteSettingsRow {
  id: string;
  singleton_key: string;
  company_name: string;
  legal_name: string;
  tagline: string;
  description: string;
  primary_phone: string;
  secondary_phone: string;
  email: string;
  address: string;
  instagram_url: string;
  instagram_handle: string;
  social_links: Array<{ platform: string; label: string; url: string }>;
  logo_dark_url: string;
  logo_light_url: string;
  footer_note: string;
  privacy_notice: string;
  privacy_policy_url: string | null;
  contact_form_enabled: boolean;
  show_portfolio: boolean;
  show_announcements: boolean;
  default_seo_title: string;
  default_seo_description: string;
  allow_indexing: boolean;
  production_domain: string | null;
  announcement_settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface BrandRow {
  id: string;
  name: string;
  slug: string;
  short_label: string;
  tagline: string | null;
  short_description: string;
  description: string;
  extended_description: string | null;
  logo_url: string | null;
  cover_image_url: string | null;
  status: BrandStatusDb;
  status_label: string;
  cta_label: string;
  external_url: string | null;
  display_order: number;
  seo_title: string | null;
  seo_description: string | null;
  no_index: boolean;
  created_at: string;
  updated_at: string;
}

export interface PageRow {
  id: string;
  brand_id: string | null;
  title: string;
  slug: string;
  content: Record<string, unknown>;
  draft_content: Record<string, unknown> | null;
  status: PageStatusDb;
  seo_title: string | null;
  seo_description: string | null;
  og_image: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ServiceRow {
  id: string;
  brand_id: string;
  title: string;
  slug: string;
  short_description: string;
  description: string | null;
  image_url: string | null;
  icon: string | null;
  highlights: string[];
  display_order: number;
  is_featured: boolean;
  approval_status: ServiceApprovalStatusDb;
  status: ServiceStatusDb;
  created_at: string;
  updated_at: string;
}

export interface EventRow {
  id: string;
  brand_id: string;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  cover_image_url: string | null;
  venue: string;
  location: string;
  starts_at: string;
  ends_at: string | null;
  registration_url: string | null;
  map_url: string | null;
  highlights: string[];
  event_status: EventStatusDb;
  publication_status: EventPublicationStatusDb;
  is_featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface MediaRow {
  id: string;
  brand_id: string | null;
  file_name: string;
  storage_bucket: MediaBucketDb;
  storage_path: string;
  mime_type: string;
  file_size: number;
  alt_text: string;
  uploaded_by: string | null;
  created_at: string;
}

export interface BannerRow {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  cta_label: string | null;
  cta_url: string | null;
  placement: BannerPlacementDb;
  starts_at: string | null;
  ends_at: string | null;
  display_order: number;
  is_active: boolean;
  event_id?: string | null;
  display_frequency?: PopupFrequencyDb;
  created_at: string;
  updated_at: string;
}

export interface AnnouncementRow {
  id: string;
  brand_id: string | null;
  title: string;
  summary: string;
  cta_label: string | null;
  cta_url: string | null;
  starts_at: string | null;
  expires_at: string | null;
  status: AnnouncementStatusDb;
  created_at: string;
  updated_at: string;
}

export interface EnquiryRow {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  brand_id: string | null;
  service_id: string | null;
  subject: string;
  message: string;
  status: EnquiryStatusDb;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface JobRow {
  id: string;
  brand_id: string | null;
  title: string;
  slug: string;
  department: string;
  location: string;
  employment_type: string;
  description: string;
  requirements: string;
  application_deadline: string | null;
  status: JobStatusDb;
  created_at: string;
  updated_at: string;
}

export interface ApplicationRow {
  id: string;
  job_id: string;
  full_name: string;
  email: string;
  phone: string;
  resume_path: string;
  cover_letter: string | null;
  status: ApplicationStatusDb;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface SeoMetadataRow {
  id: string;
  entity_type: SeoEntityTypeDb;
  entity_slug: string;
  meta_title: string | null;
  meta_description: string | null;
  og_title: string | null;
  og_image: string | null;
  canonical_override: string | null;
  no_index: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuditLogRow {
  id: string;
  admin_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}
