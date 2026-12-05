<p align="center">
  <img src="./public/brand/lyck-logo-full.webp" alt="The LYCK Co. official logo" width="220" />
</p>

# The LYCK Co. — Official Website & Admin Portal

**Turning Plans Into Experiences.**  
Official multi-division digital platform and CMS for **The LYCK Co.** (`LYCK Events`, `LYCK Digital`, `LYCK Media`), engineered for **₹0/month** recurring infrastructure on free tiers.

- **Hosting:** Vercel (with client's custom domain configured in Vercel Project Settings)
- **Admin Portal:** `/admin/login` (hidden from public navigation; requires active `super_admin` or `editor` role)

---

## Technology Stack

- **Frontend & Server:** Next.js 16 (`App Router`), React 19, TypeScript, Tailwind CSS v4, Motion, Lucide Icons
- **Backend & Storage:** Supabase Free (PostgreSQL, Row Level Security, Auth, Storage)
- **Bot Protection:** Cloudflare Turnstile Free + PostgreSQL rate limiting
- **Hosting:** Vercel (native Next.js 16 runtime, Node.js 22, custom domain)

---

## Key Features

- **Public Website:** Responsive pages for `/`, `/about`, `/services`, `/events`, `/events/[slug]`, `/brands/[slug]`, `/careers`, and `/contact` with homepage promotional event popups, Google Maps event & office links, and social brand icons.
- **Admin CMS Portal:** Draft/publish workflow for Website Copy, Divisions, Services, Events (IST display), Promotional Event Popups, Banners, Announcements, Media Library, SEO Metadata, Careers, Enquiries (CSV export), Applications (private PDF resumes), Settings, Admin Users, and Audit Logs.
- **Security:** RLS on all 15 database tables, server-only secret key isolation, magic-byte upload validation (SVG blocked), Turnstile verification, and persistent PostgreSQL rate limiting.

---

## Prerequisites & Quick Start

- **Prerequisites:** Git, **Node.js 22.x**, `npm`, and accounts on Supabase, Cloudflare, and Vercel.

```bash
git clone <repository-url>
cd lyck-co
npm ci
```

1. Copy `.env.example` to `.env.local` (`copy .env.example .env.local` on Windows CMD, `cp .env.example .env.local` on macOS/Linux) and populate your keys.
2. Follow [docs/SUPABASE_SETUP.md](./docs/SUPABASE_SETUP.md) to run migrations (`0001`, `0002`, `0003`, `0004`, `seed.sql`) and create your `super_admin` user.
3. Start locally:
   ```bash
   npm run dev
   ```
   - Public site: `http://localhost:3000`
   - Admin login: `http://localhost:3000/admin/login`

---

## Project Structure

```text
lyck-co/
├── src/
│   ├── app/              # Public routes, /admin portal, and /api handlers
│   ├── components/       # UI, layout, form, section, and admin components
│   ├── config/           # Site config, navigation, and theme tokens
│   ├── data/             # Fallback content & provisional service definitions
│   ├── lib/              # Supabase clients, auth, caching, security, storage, validation
│   ├── types/            # TypeScript & database types
│   └── proxy.ts          # Next.js 16 request proxy (admin route session protection)
├── public/brand/         # Official cropped LYCK logo, favicon, and OG assets
├── supabase/             # Ordered SQL migrations, seed.sql, bootstrap-admin.sql.example
├── docs/                 # Setup, schema, deployment, admin, backup & troubleshooting guides
├── .env.example          # Environment variable template
└── package.json
```

---

## Documentation Index

| Guide | Purpose |
| --- | --- |
| [docs/GETTING_STARTED.md](./docs/GETTING_STARTED.md) | End-to-end local setup from clone to running server |
| [docs/SUPABASE_SETUP.md](./docs/SUPABASE_SETUP.md) | Beginner-friendly 21-step database & admin bootstrap guide |
| [docs/DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md) | Tables, ER diagram, functions, triggers, RLS & storage buckets |
| [docs/ENVIRONMENT_VARIABLES.md](./docs/ENVIRONMENT_VARIABLES.md) | Every `.env` variable, visibility, and where to obtain it |
| [docs/DEPLOYMENT_GUIDE.md](./docs/DEPLOYMENT_GUIDE.md) | Vercel deployment, custom domain & Cloudflare Turnstile setup |
| [docs/ADMIN_USER_GUIDE.md](./docs/ADMIN_USER_GUIDE.md) | Non-technical guide for managing content, enquiries & media |
| [docs/FREE_TIER_LIMITATIONS.md](./docs/FREE_TIER_LIMITATIONS.md) | Quotas, 7-day Supabase pause rule & monthly monitoring |
| [docs/BACKUP_AND_RECOVERY.md](./docs/BACKUP_AND_RECOVERY.md) | Manual DB/storage backups, restore & paused project recovery |
| [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md) | Common errors, diagnostics, and safe fixes |
| [docs/CLIENT_HANDOVER_CHECKLIST.md](./docs/CLIENT_HANDOVER_CHECKLIST.md) | Account ownership transfer & final handover checklist |
| [docs/SECURITY_POLICIES.md](./docs/SECURITY_POLICIES.md) | Security architecture and RLS design |

---

## Free-Tier Limitations & Maintenance

- Designed to run on **Vercel** + **Supabase Free** (500 MB DB, 1 GB storage, 5 GB uncached egress; **pauses after 7 consecutive days of inactivity**) + **Cloudflare Turnstile Free**.
- Configure `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_ALLOW_INDEXING=true` in Vercel when ready for public search indexing.
- Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` before deploying code updates, and perform monthly manual backups per [docs/BACKUP_AND_RECOVERY.md](./docs/BACKUP_AND_RECOVERY.md).
