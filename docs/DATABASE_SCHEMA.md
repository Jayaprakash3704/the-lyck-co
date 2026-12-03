# Database Schema Overview — The LYCK Co.

All tables use UUID primary keys, `TIMESTAMPTZ` timestamps, and automated `updated_at` triggers (`supabase/migrations/202612020001_initial_schema.sql`).

1. **`admin_profiles`** — Maps `auth.users.id` to `super_admin` or `editor` roles with `is_active` flag.
2. **`site_settings`** — Singleton (`singleton_key = 'default'`) storing company contact details, Instagram, logos, privacy notice, and feature toggles.
3. **`brands`** — Multi-brand divisions (`events`, `digital`, `media`, and future divisions) with `draft`, `coming_soon`, `published`, `external` statuses.
4. **`pages`** — Structured JSONB content for `home`, `about`, `services`, `events`, `careers`, `contact` with `draft_content` / `content` separation.
5. **`services`** — Services linked to `brands(id)` with display order, featured flag, approval status, and publication status.
6. **`events`** — Events linked to `brands(id)` with UTC `TIMESTAMPTZ` dates (displayed in `Asia/Kolkata`), venue, location, `event_status`, and `publication_status`.
7. **`media`** — Storage metadata (`website-media`, `draft-media`, `resumes`) without binary blobs in PostgreSQL.
8. **`banners`** — Scheduled promotional banners by placement.
9. **`announcements`** — Company-wide or division-specific announcements with start/expiry dates.
10. **`enquiries`** — Confidential customer enquiries (`new`, `contacted`, `in_progress`, `resolved`, `archived`).
11. **`jobs`** — Career openings (`draft`, `published`, `closed`, `archived`).
12. **`applications`** — Confidential job applications referencing `jobs(id)` and private `resumes` storage paths.
13. **`seo_metadata`** — Per-entity SEO overrides (`meta_title`, `meta_description`, `og_title`, `og_image`, `canonical_override`, `no_index`).
14. **`audit_logs`** — Database-trigger-enforced append-only log of administrative mutations.
