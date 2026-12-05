# Backup, Recovery & Free-Tier Continuity Guide — The LYCK Co.

> **Free-Tier Notice:** Supabase Free does **not** include automated daily backups or point-in-time recovery (PITR). Regular manual backups are essential. Never commit database exports, `.env.local`, or applicant resumes to Git.

---

## 1. Backing Up Source Code
- Source code is stored in the **private GitHub repository** (`main` branch).
- Always keep an offline tagged release copy from the private GitHub repository in secure client storage.

---

## 2. Backing Up Database Schema & Records
1. **Schema:** Versioned in `supabase/migrations/` inside Git.
2. **Full Database Export (Recommended Monthly & Before Major Edits):**
   Using PostgreSQL's `pg_dump` (with your Supabase connection string from **Project Settings → Database**):
   ```bash
   pg_dump "$SUPABASE_DB_URL" --schema=public --no-owner --no-acl -f lyck-co-backup-YYYY-MM-DD.sql
   ```
   Store the `.sql` file in an encrypted folder or private client drive—never inside the repository.
3. **Quick Enquiry CSV Backup:**
   Sign in to `/admin/enquiries` and click **Export CSV** to download all customer enquiries.

---

## 3. Backing Up Public & Private Storage Files
1. Open Supabase Dashboard → **Storage**.
2. Download files from:
   - `website-media` (public website images)
   - `draft-media` (private draft images)
   - `resumes` (private applicant PDFs)
3. Store downloaded backups securely offline alongside your original high-resolution brand assets (`Lyck Events Logo.png`).

---

## 4. Restoring Into a Fresh Supabase Project
If you ever need to move to a brand-new Supabase Free project:
1. Follow [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) Steps 1–10 to create the project and run `0001`, `0002`, `0003`, and `0004`.
2. **Do not** run `seed.sql` if restoring an existing business backup; instead, restore your `pg_dump` data into `public` tables, or run `seed.sql` for a clean start.
3. Re-upload backed-up files into `website-media`, `draft-media`, and `resumes` in Supabase Storage.
4. Create/verify admin users in **Authentication → Users** and `public.admin_profiles`.
5. Update `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SECRET_KEY` in `.env.local` and Vercel, then redeploy.

---

## 5. Recovering a Paused Supabase Free Project
- **Rule:** Supabase Free projects pause automatically after **7 consecutive days of zero traffic**. Data is retained and not deleted.
- **Recovery:**
  1. Sign in to [supabase.com](https://supabase.com).
  2. Open **The LYCK Co.** project.
  3. Click **Restore / Resume Project** and wait 1–2 minutes.
  4. Verify the public website and `/admin/login` load normally.
- **Policy Compliance:** Do **not** run artificial ping/keep-alive bots to bypass provider inactivity rules.
