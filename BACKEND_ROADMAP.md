# Backend & Admin Portal Roadmap (Phase 2)

This document outlines the planned backend, CMS, and administrative portal requirements for **The LYCK Co.** platform. None of these features are implemented in Phase 1; however, the Phase 1 frontend is architected so data access can be swapped from local typed files (`src/data/*`) to a backend API or headless CMS through `src/lib/content/index.ts` without rebuilding UI components.

---

## 1. Future Admin Portal Requirements

The Phase 2 admin portal must support:

1. **Secure Admin Authentication** — Authenticated access for authorized administrators only (public visitors will never be required to log in).
2. **Centralized Dashboard Overview** — Summary of active divisions, upcoming events, recent customer enquiries, and open job roles.
3. **Main Website Content Management** — Edit homepage hero, about copy, brand principles, and contact CTA content.
4. **Individual Brand / Division Management** — Manage parent and division metadata, cover assets, descriptions, and division-specific sections.
5. **Service Management** — Create, edit, reorder, approve, and archive services per division.
6. **Event & Announcement Management** — Publish upcoming events, event banners, dates, venues, status updates, and division announcements.
7. **Image & Video Uploads** — Managed media library with optimized asset delivery via object storage / CDN.
8. **Customer Enquiry Management** — View, filter, assign, and track enquiry statuses.
9. **Contact Form Submissions** — Server-side validation, spam protection, email notifications, and persistent storage.
10. **Careers & Job Application Management** — Publish/close job openings and manage incoming applications.
11. **SEO Metadata Management** — Manage page titles, meta descriptions, Open Graph images, and indexing controls.
12. **Website Banners & Promotional Announcements** — Configurable site-wide or division-level announcements.
13. **Brand Activation & Publication Status** — Toggle divisions between `draft`, `coming-soon`, `published`, and `external` (with subdomain/custom domain routing support).
14. **Role-Based Administrative Permissions** — Granular permissions (e.g., Super Admin, Division Editor, Event Coordinator).

---

## 2. Candidate Technology Stack (Subject to Client Approval)

- **CMS / Admin Framework:** Payload CMS (Next.js native) or equivalent headless CMS
- **Database:** PostgreSQL
- **Media Storage:** S3-compatible object storage (e.g., Cloudflare R2, AWS S3, or Vercel Blob)
- **Transactional Email:** Resend or Postmark for enquiry notifications

---

## 3. Frontend Integration Seam

All presentation components consume data exclusively through `src/lib/content/index.ts`:

- `getBrands()`, `getVisibleBrands()`, `getPublishedBrands()`, `getBrandBySlug()`
- `getServices()`, `getActiveServices()`, `getServicesByBrand()`
- `getUpcomingEvents()`, `getAllEvents()`, `getEventBySlug()`
- `getAnnouncementsByBrand()`, `getPortfolioItems()`
- `getJobs()`, `getSiteSettings()`, `getPagesContent()`

In Phase 2, these functions can be converted to `async` CMS/database queries (leveraging Next.js 16 `use cache` and `cacheTag`) with minimal changes to route pages.
