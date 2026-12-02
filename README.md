# The LYCK Co. — Phase 1 Website

Public-facing branding and promotional website for **The LYCK Co.** (*Turning Plans Into Experiences.*).

## Technology Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Cache Components)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4
- **Animations:** Motion for React (`motion/react`)
- **Icons:** Lucide React
- **Fonts:** Space Grotesk & Manrope (`next/font/google`)

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Quality Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

## Architecture Highlights

- **Centralized Config & Content:** All site settings, navigation, divisions, provisional services, events, and page copy live in `src/config/*` and `src/data/*`, accessed via `src/lib/content/index.ts`.
- **Scalable Division Routing:** `/brands/[slug]` supports `draft`, `coming-soon`, `published`, and `external` division statuses.
- **Phase 1 Guardrails:** No fabricated events, contact details, or fake form submissions. Search indexing is disabled by default (`NEXT_PUBLIC_ALLOW_INDEXING=false`) until client sign-off.
- **Phase 2 Readiness:** See [`BACKEND_ROADMAP.md`](./BACKEND_ROADMAP.md) and [`CONTENT_CHECKLIST.md`](./CONTENT_CHECKLIST.md).

## Vercel Deployment

1. Push this repository to GitHub.
2. Import the repository into Vercel as a standard Next.js project (no database or external API keys required for Phase 1).
3. Keep `NEXT_PUBLIC_ALLOW_INDEXING=false` on preview deployments.
4. Once the client approves content and confirms the production domain, set `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_ALLOW_INDEXING=true` in Vercel Environment Variables.
