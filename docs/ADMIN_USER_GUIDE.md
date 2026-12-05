# Beginner-Friendly Administrator Handover Guide — The LYCK Co.

Welcome to **The LYCK Co.** website administration portal. This guide explains how to update website content, upload images, manage enquiries, and keep the site running smoothly on the **₹0/month free-tier stack**.

---

## 1. Signing In & Signing Out

1. Open your browser and go to:  
   `https://<your-domain>/admin/login` (e.g., your connected custom domain).
   > **Note:** Public visitors do not see any link to `/admin` on the main website. Bookmark this URL for your team.
2. Enter your **Administrator Email** and **Password**, then click **Sign In to Admin Portal**.
3. When finished, always click **Sign Out** in the top/sidebar navigation — especially on shared computers.

### Administrator Roles
- **Super Admin:** Full access to everything, including customer enquiries, job applications/resumes, website settings, admin user management, and audit logs.
- **Editor:** Can edit website text, divisions, services, events, banners, announcements, media, careers, and SEO. Cannot view confidential customer enquiries, applicant resumes, or global settings.

---

## 2. Editing & Publishing Content (No Code or Redeploy Needed)

Changes published from the Admin Portal appear on the live website automatically (cache refreshes within a few minutes or immediately via revalidation tags).

### A. Website Copy (Homepage, About, Services, Events, Contact)
1. Go to **Website Content** in the admin sidebar.
2. Select the page tab you want to edit (e.g., `Homepage`, `About Us`, `Services`, `Events`, `Contact`).
3. Update headlines, descriptions, or bullet lists.
4. Click **Save Draft** to store changes without showing them publicly, or **Publish Changes** to make them live immediately.
   > **Important:** Do **not** remove `"Provisional service framework — subject to final client confirmation."` until the client formally approves the final service list.

### B. Services
1. Go to **Services** in the admin sidebar.
2. Add, edit, reorder, or toggle **Active** status for any service.
3. Keep `approvalStatus` as `provisional` until the client signs off on each service, then switch it to `approved`.

### C. Events
1. Go to **Events → Add Event** (or edit an existing event).
2. Enter the title, division, venue, city/location, description, and start/end date & time.
   - Dates are stored in UTC and automatically displayed in **IST (`Asia/Kolkata`)** on the public site.
3. Upload or choose an **Event Poster / Banner Image** directly in the form (uploads to `website-media`) or paste a public URL.
4. Optionally add an **External Registration URL (HTTPS)** — a **Register Now** button will appear automatically on the public event card and event detail page while the event is upcoming.
5. Set Publication Status to **Published** when ready for the public homepage and `/events` page, or **Archive** when finished.

### D. Banners, Announcements & Homepage Event Promotional Popup
- **Homepage Event Promotional Popup:** Go to **Banners & Popup → Event Promotional Popup** (also accessible from **Events → Homepage Event Popup**).
  1. Click **Configure Event Popup** (or **Edit** on an existing popup).
  2. **Select an Upcoming Event** from the dropdown (if multiple events exist, choose which one to promote).
  3. Customize the **Popup Title**, **Short Promotional Description**, **Promotional Image** (upload, pick from Media Library, or use the selected event poster), and optional **CTA Text & Destination** (`View Event`, `Register Now`, or hide the button).
  4. Optionally set **Popup Start & Expiry Dates** and choose **Popup Frequency** (defaults to **Once per browser session**).
  5. Click **Preview Popup** (with Desktop and 375px Mobile viewport toggle) before saving.
  6. Check **Enable promotional popup on homepage** and click **Save Promotional Popup**.
  > **Automatic Safety:** The popup automatically hides on the public homepage if disabled, outside its start/expiry schedule, or if the selected event expires, is cancelled, archived, or unpublished.
- **Announcements:** Go to **Announcements** to post short division/company notices (toggle **Show Announcements** in **Website Settings** if you want to hide all announcements).
- **Scheduled Banners:** Go to **Banners & Popup → Scheduled Banners** to configure scheduled promotional banners for `global_top`, `homepage_hero`, `events`, or `division` placements.

### E. Business Divisions (`LYCK Events`, `LYCK Digital`, `LYCK Media`)
1. Go to **Business Divisions**.
2. Edit a division to update its description or change its status (`coming_soon`, `published`, or `external` with an HTTPS link).

---

## 3. Uploading Images & Media

1. Go to **Media Library** in the admin sidebar.
2. Choose the bucket:
   - **`website-media` (Public):** For images shown on the live website (event covers, banners, division images).
   - **`draft-media` (Private):** For internal drafts not yet meant for public viewing.
3. Enter descriptive **Alt Text** (helps accessibility and SEO).
4. Drag and drop an optimized image (**recommended ≤ 500 KB**, **maximum 1 MB**, JPG/PNG/WebP — SVG uploads are blocked for security).
5. Copy the generated URL if you want to paste it into an event or banner.

---

## 4. Managing Enquiries & Career Applications (Super Admin Only)

### Customer Enquiries (`/admin/enquiries`)
1. View all contact form submissions protected by Cloudflare Turnstile and rate limiting.
2. Filter by status (`new`, `in_progress`, `resolved`, `archived`), update status, and add internal team notes.
3. Click **Export CSV** anytime to download a spreadsheet backup of enquiries.

### Job Openings & Applications (`/admin/careers` & `/admin/applications`)
1. Create or close job openings under **Careers**.
2. View submitted applications under **Applications**.
3. Applicant PDF resumes are stored in the private **`resumes`** bucket and can only be downloaded via temporary signed links generated for Super Admins.

---

## 5. Updating Contact Details, Social Links & Map Link

1. Go to **Website Settings** to update:
   - Company / Legal Name, Tagline, Description
   - Primary & Secondary Phone, Email, Office Address
   - Instagram URL & Handle
   - Privacy Notice & Contact Form toggle (`contact_form_enabled`)
2. **Map Redirection:**
   - **Office Address (Footer & `/contact`):** Opens Google Maps using `NEXT_PUBLIC_MAP_URL` (or the default LYCK office map link if unset). To change it without editing code, set `NEXT_PUBLIC_MAP_URL` in **Vercel → Project Settings → Environment Variables** and redeploy.
   - **Events (Event Cards, Detail Pages & Popup):** Automatically generates a Google Maps search link from each event's **Venue** and **Location** fields (no environment variable needed).

---

## 6. Infrastructure Rules & Monthly Checklist

- **Vercel:** Hosting and custom domain routing.
- **Supabase Free:** 500 MB database, 1 GB storage, 5 GB uncached egress/month. **Pauses automatically after 7 days of zero traffic** (see [BACKUP_AND_RECOVERY.md](./BACKUP_AND_RECOVERY.md) for 1-click restore).
- **Cloudflare Turnstile Free:** Free bot protection on `/contact` and `/careers`.
- **GitHub Private:** Free source code hosting.

### Before Launch (Only After Client Approval)
- Do **not** connect the custom domain until the client approves all content and design.
- Do **not** enable search engine indexing (`NEXT_PUBLIC_ALLOW_INDEXING=true` + `allow_indexing` in Website Settings) until the custom domain is connected and content is approved.
- Do **not** enable any paid billing upgrades unless the client explicitly approves recurring costs.
