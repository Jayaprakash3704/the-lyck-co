# Content & Asset Checklist (Client Approval Required)

Before moving from Phase 1 Preview to full public production launch, please supply or confirm the following items:

## 1. Brand Assets
- [ ] **Official LYCK Logo (Dark & Light variants)** — Replace the placeholder vector files at `public/brand/lyck-logo-dark.svg` and `public/brand/lyck-logo-light.svg` with the official supplied logo files without altering proportions or colors.
- [ ] **Favicon / App Icon** — Supply official brand icon for `src/app/favicon.ico` / `src/app/icon.png`.
- [ ] **Hero Media (Optional)** — Supply approved high-resolution event photography or muted background video for `public/images/` or `public/videos/`.

## 2. Services Confirmation
- [ ] Review and approve the provisional service categories in `src/data/services.ts`:
  - Event Planning & Management
  - Corporate Events
  - Brand Activations
  - Promotional Events
  - Creative Experiences
  - Event Production & Coordination
- [ ] Confirm whether any services should be added, renamed, or removed before enabling production indexing.

## 3. Contact & Legal Information
- [ ] Official business email address (`src/config/site.ts`)
- [ ] Official business phone number (`src/config/site.ts`)
- [ ] Office / studio address (`src/config/site.ts`)
- [ ] Approved social media profile URLs (`src/config/site.ts`)
- [ ] Approved Privacy Policy page/URL (`src/config/site.ts`)

## 4. Events, Announcements & Portfolio
- [ ] Confirmed upcoming events (title, date, location, description, banner image) in `src/data/events.ts`
- [ ] Approved portfolio photographs and project descriptions in `src/data/events.ts`, then set `features.showPortfolio: true` in `src/config/site.ts`

## 5. Production Domain & SEO Activation
- [ ] Confirm production domain and set `NEXT_PUBLIC_SITE_URL`
- [ ] Set `NEXT_PUBLIC_ALLOW_INDEXING=true` only after final client sign-off
