# Database Schema Reference — The LYCK Co.

All database objects are defined across four additive SQL migrations under `supabase/migrations/`:
1. `0001_initial_schema.sql`
2. `0002_rls_and_storage.sql`
3. `0003_security_and_rate_limits.sql`
4. `0004_event_promo_popup.sql`

---

## 1. Entity Relationship Diagram

```mermaid
erDiagram
  brands ||--o{ services : "has many (optional brand_id)"
  brands ||--o{ events : "hosts (optional brand_id)"
  brands ||--o{ banners : "targets (optional brand_id)"
  jobs ||--o{ applications : "receives (job_id)"
  admin_profiles ||--o{ audit_logs : "records (actor_id)"
```

---

## 2. Database Tables (15 Tables)

| Table | Purpose | Key Columns | Public Access | Admin Access | Admin Module |
| --- | --- | --- | --- | --- | --- |
| `admin_profiles` | Admin roles & active status | `id` (PK, Auth UUID), `email`, `full_name`, `role` (`super_admin` / `editor`), `is_active` | **None** | Read own; Super Admin manages all | `/admin/users` |
| `site_settings` | Global company, contact, & feature toggles | `singleton_key` (`default`), `company_name`, `legal_name`, `email`, `primary_phone`, `secondary_phone`, `address`, `instagram_url`, `contact_form_enabled`, `allow_indexing` | Read | Super Admin update | `/admin/settings` |
| `brands` | Business divisions (`events`, `digital`, `media`) | `id`, `slug` (unique), `name`, `status` (`published`/`coming_soon`/`external`/`hidden`), `display_order` | Read (where `status <> 'hidden'`) | Active Admin CRUD | `/admin/brands` |
| `pages` | CMS copy with draft & live JSONB | `id`, `slug` (`home`, `about`, `services`, `events`, `careers`, `contact`), `draft_content`, `published_content`, `status` | Read (where `status = 'published'`) | Active Admin CRUD | `/admin/website` |
| `services` | Service offerings & provisional flag | `id`, `brand_id` (FK → `brands`), `slug`, `title`, `approval_status` (`approved`/`provisional`/`future`), `is_active`, `display_order` | Read (where `is_active = true`) | Active Admin CRUD | `/admin/services` |
| `events` | Event listings (UTC stored, IST displayed) | `id`, `brand_id` (FK → `brands`), `slug`, `title`, `starts_at`, `ends_at`, `publication_status` | Read (where `publication_status = 'published'`) | Active Admin CRUD | `/admin/events` |
| `media` | Uploaded asset metadata | `id`, `bucket_id`, `storage_path`, `public_url`, `alt_text`, `mime_type`, `size_bytes`, `uploaded_by` | Read (`bucket_id = 'website-media'`) | Active Admin CRUD | `/admin/media` |
| `banners` | Scheduled promotional banners & homepage event popup | `id`, `placement` (`global_top`/`homepage_hero`/`events`/`division`/`homepage_popup`), `event_id` (FK → `events`), `display_frequency`, `is_active`, `starts_at`, `ends_at` | Read (active & within schedule) | Active Admin CRUD | `/admin/banners` |
| `announcements` | Top-of-site notices | `id`, `title`, `message`, `status`, `starts_at`, `ends_at` | Read (published & within schedule) | Active Admin CRUD | `/admin/announcements` |
| `enquiries` | Contact form submissions | `id`, `full_name`, `email`, `phone`, `interest`, `message`, `status`, `internal_notes` | **None** (server-inserted via API) | **Super Admin only** | `/admin/enquiries` |
| `jobs` | Career openings | `id`, `slug`, `title`, `department`, `location`, `status` (`draft`/`published`/`closed`), `application_deadline` | Read (where `status = 'published'`) | Active Admin CRUD | `/admin/careers` |
| `applications` | Job applications & resume paths | `id`, `job_id` (FK → `jobs`), `full_name`, `email`, `resume_path`, `status`, `internal_notes` | **None** (server-inserted via API) | **Super Admin only** | `/admin/applications` |
| `seo_metadata` | Per-page & per-entity SEO tags | `id`, `entity_type`, `entity_slug`, `meta_title`, `meta_description`, `no_index`, `og_image` | Read | Active Admin CRUD | `/admin/seo` |
| `audit_logs` | Immutable admin change history | `id`, `actor_id` (FK → `admin_profiles`), `actor_email`, `action`, `entity_type`, `entity_id`, `metadata` | **None** | **Super Admin read only** | `/admin/audit-logs` |
| `rate_limits` | Persistent API rate-limit counters | `bucket_key` (PK), `request_count`, `window_started_at`, `expires_at` | **None** | Server-only (`consume_rate_limit`) | N/A (API security) |

---

## 3. Functions, Triggers & Indexes

- **`public.set_updated_at()`**: `BEFORE UPDATE` trigger keeping `updated_at` current on all editable tables.
- **`public.is_active_admin()`**: `SECURITY DEFINER` helper checking `admin_profiles` (`is_active = true`).
- **`public.is_super_admin()`**: `SECURITY DEFINER` helper checking `admin_profiles` (`role = 'super_admin' AND is_active = true`).
- **`public.record_audit_log()`**: `AFTER INSERT OR UPDATE OR DELETE` trigger recording administrative changes into `audit_logs` (active on `admin_profiles`, `site_settings`, `brands`, `pages`, `services`, `events`, `jobs`, `enquiries`, `applications`, `banners`, `announcements`, `media`, `seo_metadata`).
- **`public.consume_rate_limit(p_key, p_max_requests, p_window_ms)`**: Atomic PostgreSQL rate limiter used by `/api/enquiries` and `/api/applications`.
- **Indexes:** Covering status/order/date lookups (`idx_brands_status_order`, `idx_pages_status_slug`, `idx_services_brand_status_order`, `idx_events_pub_status_starts_at`, `idx_banners_active_placement_order`, `idx_announcements_status_dates`, `idx_enquiries_status_created`, `idx_jobs_status_deadline`, `idx_applications_job_status_created`, `idx_audit_logs_created`, `idx_rate_limits_expires_at`).

---

## 4. Storage Buckets (3 Buckets)

| Bucket ID | Visibility | Size Limit | Allowed MIME Types | Access Control |
| --- | --- | --- | --- | --- |
| `website-media` | **Public** | 1 MB (`1048576` bytes) | `image/jpeg`, `image/png`, `image/webp` | Public read; Active Admin upload/update/delete |
| `draft-media` | **Private** | 1 MB (`1048576` bytes) | `image/jpeg`, `image/png`, `image/webp` | Active Admin read/upload/delete |
| `resumes` | **Private** | 2 MB (`2097152` bytes) | `application/pdf` | Server-only upload via `/api/applications`; **Super Admin only** read/delete via signed URLs |
