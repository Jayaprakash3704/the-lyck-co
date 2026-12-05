# Troubleshooting Guide — The LYCK Co.

Use these safe diagnostic steps if you encounter an issue locally or in production. **Never disable Row Level Security (RLS), authentication checks, or Turnstile verification as a shortcut.**

---

### 1. `npm ci` or `npm install` Fails
- **Cause:** Incompatible Node.js version, stale lockfile, or network interruption.
- **Verify:** Run `node -v` (should be **v20+** / **v22.x**).
- **Fix:** Upgrade Node.js to v22 LTS, delete `node_modules`, and re-run `npm ci`.

### 2. Node.js Version Incompatibility
- **Cause:** Local Node version is older than Next.js 16 / React 19 requirements.
- **Fix:** Install **Node.js 22 LTS** from [nodejs.org](https://nodejs.org).

### 3. Port 3000 Already in Use
- **Cause:** Another dev server is already running on port `3000`.
- **Fix:** Stop the other terminal process, or run `npx next dev -p 3001`.

### 4. Missing Environment Variables
- **Cause:** `.env.local` does not exist locally or variables are missing in Vercel.
- **Verify:** Check `.env.local` against `.env.example` (or Vercel **Project → Settings → Environment Variables**).
- **Fix:** Copy `.env.example` to `.env.local`, populate all required keys, and restart `npm run dev` (or trigger a Vercel redeploy).

### 5. Supabase Connection Failure
- **Cause:** Wrong `NEXT_PUBLIC_SUPABASE_URL` / key, or the Supabase Free project is paused.
- **Verify:** Open Supabase Dashboard and confirm the project status is **Active** (green) and URLs match.
- **Fix:** Resume the project if paused, or update the keys in `.env.local` / Vercel.

### 6. SQL Migration Errors
- **Cause:** Running migrations out of order or running `0001` again on a modified database.
- **Fix:** Always run `0001` → `0002` → `0003` → `seed.sql` in order on a fresh database. Check the exact SQL error message in Supabase SQL Editor.

### 7. Missing Database Tables
- **Cause:** Initial migrations were not executed in the Supabase project.
- **Verify:** Open Supabase **Table Editor** and check for `site_settings`, `brands`, `pages`, `services`, `events`, etc.
- **Fix:** Run the missing migration files in **SQL Editor** in order.

### 8. Administrator Login Failure
- **Cause:** Wrong email/password, user email not auto-confirmed, or Supabase Auth URL mismatch.
- **Verify:** Check Supabase **Authentication → Users** to confirm the user exists and is **Confirmed**.
- **Fix:** Reset password in Supabase Auth Users if needed, and verify **Authentication → URL Configuration** includes your site URL.

### 9. Missing Administrator Role (Logged In but Blocked from `/admin`)
- **Cause:** The user exists in `auth.users` but has no active row in `public.admin_profiles`.
- **Verify:** Check `public.admin_profiles` in Supabase Table Editor for the user's `id` (`UUID`).
- **Fix:** Run `supabase/bootstrap-admin.sql.example` with the user's exact UID and `is_active = TRUE`.

### 10. RLS Permission Errors
- **Cause:** Attempting to read/write private tables (`enquiries`, `applications`, `admin_profiles`) without an active admin session, or an `editor` trying to access `super_admin`-only modules.
- **Fix:** Ensure you are signed in with the required role (`super_admin` for enquiries, applications, settings, users, and audit logs).

### 11. Storage Upload Errors
- **Cause:** File exceeds size limit (1 MB for media, 2 MB for PDF resumes) or uses a blocked file type (e.g., SVG is blocked).
- **Fix:** Compress images to ≤ 500 KB (WebP/PNG/JPG) and ensure resumes are valid PDFs ≤ 2 MB.

### 12. Turnstile Verification Failure
- **Cause:** Using dummy test keys in production, or live domain is missing from Cloudflare Turnstile **Allowed Hostnames**.
- **Verify:** Check `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` in Vercel and check Cloudflare Turnstile widget hostnames.
- **Fix:** Add your custom domain (and preview hostname if needed) to Cloudflare Turnstile allowed hostnames, and use real keys in Vercel.

### 13. Contact Form Submission Failure
- **Cause:** Turnstile token failed, rate limit triggered (max 5 submissions per 10 minutes per IP), or `contact_form_enabled` is `false` in `/admin/settings`.
- **Fix:** Wait 10 minutes if rate-limited, verify Turnstile keys, and check **Contact Form Enabled** in `/admin/settings`.

### 14. Vercel Build Failure
- **Cause:** TypeScript/lint error, missing env var at build time, or Node version mismatch.
- **Verify:** Check Vercel **Deployments → Build Logs** and run `npm run lint` + `npx tsc --noEmit` locally.
- **Fix:** Resolve the reported error, push to GitHub, and redeploy.

### 15. Supabase Project Inactivity (7-Day Pause)
- **Cause:** Supabase Free pauses projects after 7 consecutive days of zero traffic.
- **Fix:** Sign in to [supabase.com](https://supabase.com) → open the project → click **Restore / Resume Project** and wait 1–2 minutes.

### 16. Usage Quota Exhaustion
- **Cause:** Exceeded 1 GB Supabase storage, 5 GB egress, or Vercel plan limits.
- **Fix:** Delete unused draft media in `/admin/media`, optimize large images, and review usage dashboards monthly.
