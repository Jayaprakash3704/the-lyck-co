# Free-Tier Limits & Cost Continuity — The LYCK Co.

The LYCK Co. platform is architected to operate at **₹0 / month** in recurring infrastructure subscriptions using free tiers. Free-tier availability remains subject to each provider's usage limits and terms of service.

---

## 1. Monthly Infrastructure Cost Summary

| Service | Plan | Monthly Cost | Purpose |
| --- | --- | --- | --- |
| **Vercel** | Hosting | Native Next.js 16 hosting, edge/serverless functions, custom domain |
| **Supabase** | Free | **₹0 / month** | PostgreSQL database, Auth, and file/media storage |
| **Cloudflare Turnstile** | Free | **₹0 / month** | Bot & spam protection on Contact and Careers forms |
| **GitHub** | Free (Private Repo) | **₹0 / month** | Private source code hosting & CI trigger |
| **Custom Domain** | Client's Domain | Registrar renewal | Connected directly in Vercel Project Settings |

---

## 2. Provider Limits & What Happens When Exhausted

### A. Supabase Free
- **Database Size:** 500 MB (plenty for CMS text, events, enquiries, and audit logs).
- **Storage:** 1 GB total across `website-media`, `draft-media`, and `resumes`.
  - *Mitigation:* Upload web-optimized images (≤ 500 KB, max 1 MB enforced) and PDFs (max 2 MB enforced).
- **Bandwidth / Egress:** 5 GB uncached egress + 5 GB cached egress per month.
- **Auth:** 50,000 Monthly Active Users (MAU).
- **7-Day Inactivity Pause:** Supabase Free projects **automatically pause after 7 consecutive days of zero API/database traffic**.
  - *Impact:* Public dynamic queries and `/admin` login fail until restored. Data is retained (not deleted).
  - *Recovery:* Log in to Supabase Dashboard → click **Restore / Resume Project** (takes 1–2 minutes).
- **No Automated Backups:** Point-in-time recovery (PITR) is not included on Free tier. Follow [BACKUP_AND_RECOVERY.md](./BACKUP_AND_RECOVERY.md) monthly.
- **If Quotas Are Exhausted:** API/storage requests may be throttled or fail until usage resets next billing cycle or unused media is deleted.

### B. Vercel Hosting
- **Next.js 16 Runtime:** Zero-config builds and custom domain SSL.
- **Usage Monitoring:** Review monthly bandwidth and function invocations in Vercel **Usage**.

### C. Cloudflare Turnstile Free
- Free tier supports standard website bot protection with generous monthly verifications.

---

## 3. How to Monitor Resource Consumption

1. **Supabase:** Open **Project Settings → Usage** once a month to check Database MB, Storage MB, and Egress GB.
2. **Vercel:** Open **Project → Usage** once a month to check bandwidth and function invocations.

---

## 4. When Paid Infrastructure Might Be Needed in the Future

You do **not** need paid plans right now. Paid upgrades would only be worth considering later if:
- Media uploads exceed **1 GB** (or traffic exceeds **5 GB/month** egress).
- You require **automated daily database backups / PITR** or zero 7-day inactivity pauses.
- High traffic or compute exceeds your Vercel plan's included limits.
- You add transactional email services (e.g., automated email alerts on new enquiries).
