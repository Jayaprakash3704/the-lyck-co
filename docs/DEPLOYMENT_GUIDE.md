# Deployment Guide — The LYCK Co.

This application is a portable Next.js 16 modular monolith backed by Supabase.

## Hosting Considerations
- Do **not** deploy a commercial business website on a hosting tier whose Terms of Service prohibit commercial use (e.g., Vercel Hobby). Use a commercial-friendly Node.js/Next.js host (such as Cloudflare, Netlify Pro, Railway, Render, DigitalOcean App Platform, or a commercial VPS).

## Pre-Deployment Checklist
1. **Replace Cloudflare Turnstile test keys:** Create a real Turnstile widget in Cloudflare for your production domain and set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. Dummy `1x0000...` keys are rejected in production builds.
2. **Set Production Environment Variables:**
   - `NEXT_PUBLIC_SITE_URL=https://your-production-domain.com`
   - `NEXT_PUBLIC_ALLOW_INDEXING=true` (only after client approval)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY` (server-only)
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
   - `TURNSTILE_SECRET_KEY` (server-only)
3. **Update Supabase Auth URL Configuration:**
   - Set **Site URL** to `https://your-production-domain.com`
   - Add `https://your-production-domain.com/auth/callback` to **Redirect URLs**
4. **Create Client's Super Admin Account** in Supabase Auth and `admin_profiles` before handover.
