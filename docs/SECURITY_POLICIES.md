# Security Policies & Test Matrix — The LYCK Co.

## Row Level Security (RLS) Summary

All 14 tables in `public` have RLS enabled (`supabase/migrations/202612020002_rls_and_storage.sql`):

| Table | Anonymous (`anon`) | Authenticated Non-Admin | Editor (`editor`) | Super Admin (`super_admin`) |
| --- | --- | --- | --- | --- |
| `site_settings` | Read | Read | Read | Read / Write |
| `brands` | Read (`status <> 'draft'`) | Read (`status <> 'draft'`) | Full CRUD | Full CRUD |
| `pages` | Read (`status = 'published'`) | Read (`status = 'published'`) | Full CRUD | Full CRUD |
| `services` | Read (`status = 'published'`) | Read (`status = 'published'`) | Full CRUD | Full CRUD |
| `events` | Read (`publication_status = 'published'`) | Read (`publication_status = 'published'`) | Full CRUD | Full CRUD |
| `media` | Read (`website-media` only) | Read (`website-media` only) | Full CRUD | Full CRUD |
| `banners` | Read (active & in schedule) | Read (active & in schedule) | Full CRUD | Full CRUD |
| `announcements` | Read (published & in schedule) | Read (published & in schedule) | Full CRUD | Full CRUD |
| `jobs` | Read (`status = 'published'`) | Read (`status = 'published'`) | Full CRUD | Full CRUD |
| `seo_metadata` | Read | Read | Full CRUD | Full CRUD |
| `enquiries` | **Denied** | **Denied** | **Denied** | Read / Update / Delete |
| `applications` | **Denied** | **Denied** | **Denied** | Read / Update / Delete |
| `admin_profiles` | **Denied** | Read own row (if active) | Read own row | Full CRUD |
| `audit_logs` | **Denied** | **Denied** | **Denied** | Read only |

## Security Test Matrix

Run these verification checks after configuring your Supabase project:

1. **Anonymous visitor cannot read confidential tables:** `GET /rest/v1/enquiries`, `/rest/v1/applications`, `/rest/v1/admin_profiles`, `/rest/v1/audit_logs` with `apikey = NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` return `[]` / `0` rows.
2. **Anonymous visitor cannot bypass Turnstile:** Direct `POST /rest/v1/enquiries` or `/rest/v1/applications` fails with `42501` RLS violation.
3. **Public submissions require Turnstile + Zod:** `POST /api/enquiries` and `POST /api/applications` reject missing/invalid Turnstile tokens and enforce rate limits.
4. **Private storage protection:** `resumes` and `draft-media` are private; unauthenticated requests to their object URLs fail. Super Admins download resumes via short-lived (120s) signed URLs.
5. **Role escalation prevention:** An `editor` cannot `INSERT`/`UPDATE` `admin_profiles`, cannot view `enquiries` or `applications`, and cannot modify `site_settings`.
6. **Deactivated admin lockout:** Setting `is_active = false` on `admin_profiles` immediately blocks dashboard access and all server actions.
