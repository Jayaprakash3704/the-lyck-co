# Supabase Security Hardening & Verification Guide

This guide documents the database security architecture, migration execution order, and Supabase Dashboard checks for **The LYCK Co.** backend.

> **Important:** Run SQL migrations in exact numerical order on a fresh database. Do not reset or re-run `0001_initial_schema.sql` / `0002_rls_and_storage.sql` on a populated database.

---

## 1. SQL Migration Execution Order

Run the files below in **Supabase Dashboard → SQL Editor → New query**:

| Order | Migration File | Purpose |
| --- | --- | --- |
| 1 | `supabase/migrations/0001_initial_schema.sql` | Core tables, indexes, and `set_updated_at()` trigger |
| 2 | `supabase/migrations/0002_rls_and_storage.sql` | Row Level Security (RLS), audit triggers, and storage buckets |
| 3 | `supabase/migrations/0003_security_and_rate_limits.sql` | Persistent rate limiting, SVG upload blocking, and audit hardening |
| 4 | `supabase/migrations/0004_event_promo_popup.sql` | Homepage promotional event popup fields on `public.banners` |

### Key Security Controls Applied by Migration `0003`
- Creates `public.rate_limits` (`key_hash`, `hits`, `window_expires_at`, `updated_at`) with an index on `window_expires_at` and RLS enabled with **no** `anon`/`authenticated` policies.
- Creates `public.consume_rate_limit(p_key_hash, p_max_requests, p_window_seconds)` (`SECURITY DEFINER`) and restricts `EXECUTE` strictly to `service_role`.
- Removes `image/svg+xml` from the `website-media` storage bucket's `allowed_mime_types`.
- Attaches `public.record_audit_log()` triggers to `banners`, `announcements`, `media`, and `seo_metadata`.

---

## 2. Supabase Dashboard Verification Checklist

1. **Authentication → Sign In / Providers**
   - **Allow new users to sign up:** **DISABLED** (admin accounts are provisioned manually by a Super Admin).
   - **Allow anonymous sign-ins:** **DISABLED**.
2. **Authentication → URL Configuration**
   - Set **Site URL** to `https://<your-domain>` and add `https://<your-domain>/auth/callback` to **Redirect URLs**.
3. **Database → Tables & RLS**
   - Confirm RLS is enabled on all 15 tables (`site_settings`, `brands`, `pages`, `services`, `events`, `media`, `banners`, `announcements`, `jobs`, `seo_metadata`, `admin_profiles`, `enquiries`, `applications`, `audit_logs`, `rate_limits`).
4. **Storage → Buckets**
   - `website-media` (Public)
   - `draft-media` (Private)
   - `resumes` (Private)
