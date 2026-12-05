# Security Policies & Architecture — The LYCK Co.

## 1. Authentication & Role-Based Access Control (RBAC)
- **Supabase Auth:** Email/password authentication with public sign-ups and anonymous sign-ins disabled.
- **Session Refresh (`src/proxy.ts` + `src/lib/supabase/proxy.ts`):** Refreshes Supabase SSR cookies and redirects unauthenticated `/admin/*` requests (except `/admin/login`) to `/admin/login`.
- **Server-Side Authorization (`src/lib/auth/require-admin.ts`):** Every protected Server Component and Server Action re-verifies the authenticated user, checks `admin_profiles.is_active = true`, and enforces granular permissions (`super_admin` vs `editor`).

## 2. Database Row Level Security (RLS)
- RLS is enabled on all 15 tables in `public`.
- Confidential tables (`admin_profiles`, `enquiries`, `applications`, `audit_logs`, `rate_limits`) have **zero** `anon` read/write policies.
- Public tables (`site_settings`, `brands`, `pages`, `services`, `events`, `media`, `banners`, `announcements`, `jobs`, `seo_metadata`) expose only published, active, non-expired records to `anon`.

## 3. Public Form & API Protections (`/api/enquiries`, `/api/applications`)
- **Server-Side Contact Form Gate:** `POST /api/enquiries` verifies `site_settings.contact_form_enabled` on the server and rejects submissions with HTTP `403` when paused.
- **Persistent Rate Limiting & Duplicate Guard (`public.rate_limits` + `consume_rate_limit` RPC):** Uses SHA-256 hashed identifiers (no raw IP addresses stored) and atomic PostgreSQL `INSERT ... ON CONFLICT DO UPDATE` locks (5 requests / 10 min per IP hash; 120s duplicate cooldown). `consume_rate_limit` is restricted to `service_role`.
- **Bot Protection:** Cloudflare Turnstile server-side verification (`src/lib/security/turnstile.ts`); dummy test keys are rejected when `NODE_ENV === "production"`.
- **Input & File Validation:** Zod schemas (`src/lib/validation/schemas.ts`), 32 KB JSON payload limit on `/api/enquiries`, PDF MIME + `<= 2 MB` size + `%PDF` magic-byte verification on `/api/applications`.

## 4. Storage & Media Security
- `website-media`: Public read, 20 MB limit; `0003_security_and_rate_limits.sql` removes `image/svg+xml` so SVG uploads are blocked at both storage and app layers.
- `draft-media`: Private bucket, active-admin access only via signed URLs.
- `resumes`: Private bucket, 2 MB PDF only, `super_admin` signed URL access (120s expiry).
- `deleteMediaAction`: Checks media references in TypeScript without PostgREST `.or()` string interpolation.

## 5. Audit Logging & XSS Prevention
- `record_audit_log()` triggers log `INSERT`/`UPDATE`/`DELETE` mutations (without storing PII or secrets) across all core tables, including `banners`, `announcements`, `media`, and `seo_metadata` (added in migration `0003`).
- `savePageDraftAction` rejects `<script`, `javascript:`, and inline `on*=` attributes.
- External brand redirect URLs are validated to allow only `http:` / `https:` schemes.
- CSV export cells are sanitized against spreadsheet formula injection (`sanitizeCsvCell` in `src/lib/security/rate-limit.ts`).
