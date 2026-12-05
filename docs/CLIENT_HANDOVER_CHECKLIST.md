# Client Handover & Ownership Transfer Checklist — The LYCK Co.

Do not mark items complete until verified by the client and/or developer.

---

## 1. Account & Infrastructure Ownership Transfer

Before final sign-off, confirm the client holds **Owner / Admin** access to all accounts below:

| Asset / Service | Required Client Ownership |
| --- | --- |
| **GitHub Private Repository** | Client GitHub account added as Repository **Owner / Admin** |
| **Supabase Project** | Client account added as **Owner** of `The LYCK Co.` organization / `lyck-co-backend` project |
| **Vercel Project** | Client account added as **Owner** for the Vercel project & custom domain |
| **Cloudflare Turnstile** | Client Cloudflare account has **Super Administrator** access to Turnstile widget |
| **Custom Domain** | Client retains full registrar/DNS control connected to Vercel |
| **Admin Portal Accounts** | Client holds active `super_admin` credentials |

> **Security Note:** Do not remove developer access until the client confirms successful sign-in to every dashboard and `/admin/login`.

---

## 2. Final Handover Checklist

- [ ] Source code delivered (private GitHub repository access)
- [ ] GitHub access granted
- [ ] Supabase ownership confirmed
- [ ] Vercel ownership confirmed
- [ ] Cloudflare access confirmed
- [ ] Environment configuration completed
- [ ] Database migrations verified (`0001`, `0002`, `0003`, `0004`, `seed.sql`)
- [ ] Administrator account configured (`super_admin` in `admin_profiles`)
- [ ] Administrator credentials transferred securely (out-of-band, never in Git)
- [ ] Public website verified (desktop & mobile layouts)
- [ ] Admin dashboard verified (authenticated login/logout)
- [ ] Contact form verified (valid Turnstile submission + `/admin/enquiries`)
- [ ] Content publishing verified (CMS edit → live site without redeploy)
- [ ] Media uploads verified (`website-media` + private `resumes`)
- [ ] Database and media backups configured
- [ ] Documentation reviewed (`README.md`, `docs/*`)
- [ ] Usage limits reviewed (Vercel limits, Supabase 7-day pause & manual backups)
- [ ] Custom domain & SSL verified in Vercel
- [ ] Search engine indexing configured (`NEXT_PUBLIC_ALLOW_INDEXING=true` when ready for public launch)
