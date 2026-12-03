# Phase 2 Testing Checklist — The LYCK Co.

## Build & Static Verification (Completed Locally)
- [x] `npx tsc --noEmit`
- [x] `npm run lint`
- [x] `npm run build`

## Integration & Security Tests (Execute After Supabase `.env.local` Setup)
- [ ] Valid Super Admin login at `/admin/login`
- [ ] Invalid credential rejection & error display
- [ ] Unauthenticated `/admin` redirect to `/admin/login`
- [ ] Non-admin / deactivated user denial
- [ ] Editor role restrictions (cannot access `/admin/enquiries`, `/admin/applications`, `/admin/settings`, `/admin/users`, `/admin/audit-logs`)
- [ ] Website Content Draft Save vs Publish & public cache invalidation
- [ ] Division status transitions (`draft` -> `coming_soon` -> `published` -> `external`)
- [ ] Service & Event CRUD + IST date display
- [ ] Media upload to `website-media` and `draft-media` + signed URLs + delete protection
- [ ] Contact form submission with Turnstile -> visible in `/admin/enquiries` + CSV export
- [ ] Job publication -> Career application with PDF resume -> signed download in `/admin/applications`
- [ ] Anonymous RLS checks: `enquiries`, `applications`, `admin_profiles`, `audit_logs`, `resumes` bucket all deny public read/write
