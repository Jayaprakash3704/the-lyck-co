# Beginner-Friendly Supabase Setup Guide — The LYCK Co.

Follow **Steps 1 to 21** below to set up a fresh Supabase Free project for **The LYCK Co.** from scratch.

> **Important:** Run the SQL migration files **once per fresh database** in exact numerical order (`0001` → `0002` → `0003` → `0004` → `seed.sql`).

---

## Step-by-Step Supabase Project Setup

### 1. Create a Supabase Account
Go to [supabase.com](https://supabase.com) and sign up (GitHub or email).

### 2. Create an Organization
Click **New Organization** and set:
- **Organization Name:** `The LYCK Co.`
- **Plan:** **Free** (`₹0/month`)

### 3. Create a Free Project
Click **New Project** inside `The LYCK Co.` organization.

### 4. Choose Project Name and Region
- **Project Name:** `lyck-co-backend`
  > *Note:* The display name (`lyck-co-backend`) is separate from the automatically generated project reference ID and PostgreSQL database name. Do not attempt to rename the internal PostgreSQL database.
- **Region:** Choose **Mumbai (`ap-south-1`)** if available (closest to India).

### 5. Create & Save the Database Password
Enter a strong, unique **Database Password** and save it in a secure password manager. Click **Create new project** and wait 1–2 minutes for provisioning.

### 6. Locate the Project URL
In the left sidebar, click **Project Settings** (gear icon) → **API**. Copy **Project URL** (`https://xxxxxxxx.supabase.co`) → paste into `NEXT_PUBLIC_SUPABASE_URL`.

### 7. Locate the Publishable API Key
On the same **API** page, copy the **Publishable key** (`sb_publishable_...`) → paste into `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

### 8. Locate the Server-Only Secret Key
On the same **API** page, reveal and copy the **Secret key** (`sb_secret_...`) → paste into `SUPABASE_SECRET_KEY`. **Never** expose this key in browser code or commit it to Git.

---

### 9. Open the SQL Editor
In the left sidebar of Supabase Dashboard, click **SQL Editor** → **New query**.

### 10. Execute the SQL Migration Files in Exact Order

Run each file **one at a time**, in this exact order:

#### Migration 1 — Core Tables & Indexes
- **File path:** `supabase/migrations/0001_initial_schema.sql`
- **Action:** Open the file in your code editor, select all, copy, paste into **SQL Editor**, and click **Run** (or `Ctrl+Enter`).
- **Expected result:** `Success. No rows returned`. Creates 14 core tables (`admin_profiles`, `site_settings`, `brands`, `pages`, `services`, `events`, `media`, `banners`, `announcements`, `enquiries`, `jobs`, `applications`, `seo_metadata`, `audit_logs`) and `set_updated_at()` trigger function.

#### Migration 2 — Row Level Security (RLS), Audit Triggers & Storage Buckets
- **File path:** `supabase/migrations/0002_rls_and_storage.sql`
- **Prerequisite:** Migration 1 succeeded.
- **Action:** Open a **New query**, paste the full contents of `0002_rls_and_storage.sql`, and click **Run**.
- **Expected result:** `Success. No rows returned`. Creates `is_active_admin()`, `is_super_admin()`, `record_audit_log()`, all RLS policies, and the 3 storage buckets (`website-media`, `draft-media`, `resumes`).

#### Migration 3 — Security Hardening & Rate Limiting
- **File path:** `supabase/migrations/0003_security_and_rate_limits.sql`
- **Prerequisite:** Migration 2 succeeded.
- **Action:** Open a **New query**, paste the full contents of `0003_security_and_rate_limits.sql`, and click **Run**.
- **Expected result:** `Success. No rows returned`. Creates `rate_limits` table, `consume_rate_limit()` function, removes SVG MIME types from storage buckets, and adds audit triggers for `banners`, `announcements`, `media`, and `seo_metadata`.

#### Migration 4 — Homepage Event Promotional Popup
- **File path:** `supabase/migrations/0004_event_promo_popup.sql`
- **Prerequisite:** Migration 3 succeeded.
- **Action:** Open a **New query**, paste the full contents of `0004_event_promo_popup.sql`, and click **Run**.
- **Expected result:** `Success. No rows returned`. Extends `public.banners` (`placement` allows `'homepage_popup'`, adds `event_id` foreign key to `public.events`, and adds `display_frequency` with default `'once_per_session'`), preserving all existing RLS policies and audit triggers.

> **If an error occurs:** Read the error line in SQL Editor. Most errors happen if a previous migration was skipped or pasted partially. Do **not** run destructive `DROP TABLE` commands; fix the missing step and re-run.

### 11. Execute the Initial Seed File
- **File path:** `supabase/seed.sql`
- **Action:** Open a **New query**, paste `supabase/seed.sql`, and click **Run**.
- **Expected result:** Inserts default `site_settings`, 3 divisions (`LYCK Events`, `LYCK Digital`, `LYCK Media`), provisional services, and default page content. Uses `ON CONFLICT DO NOTHING`, so it is safe and will not overwrite existing edits.

---

### 12. Verify Tables Exist
Click **Table Editor** in the left sidebar and confirm all 15 tables appear under `public`: `admin_profiles`, `site_settings`, `brands`, `pages`, `services`, `events`, `media`, `banners`, `announcements`, `enquiries`, `jobs`, `applications`, `seo_metadata`, `audit_logs`, `rate_limits`.

### 13. Verify RLS Policies
Click **Authentication → Policies** (or check the shield icon in Table Editor) and confirm **RLS is enabled** on every table.

### 14. Verify Storage Buckets
Click **Storage** in the left sidebar and confirm these 3 buckets exist:
- `website-media` (**Public**)
- `draft-media` (**Private**)
- `resumes` (**Private**)

### 15. Disable Public Registration
Click **Authentication → Providers → Email** (and **Sign In / Up** settings):
- **Disable** public user sign-ups (`Allow new users to sign up` = OFF).
- **Disable** anonymous sign-ins.
Only administrators invited/created via the Supabase Dashboard should be able to sign in.

### 16. Create the First Administrator Account
1. Go to **Authentication → Users**.
2. Click **Add user → Create new user**.
3. Enter the administrator's email and a strong password.
4. Check **Auto Confirm User** and click **Create user**.

### 17. Copy the Administrator User UID
In **Authentication → Users**, copy the **User UID** (UUID format, e.g., `a1b2c3d4-...`) of the user you just created.

### 18. Assign the `super_admin` Role
1. Open `supabase/bootstrap-admin.sql.example`.
2. Copy its SQL into **SQL Editor → New query**.
3. Replace the placeholder UUID, email, and full name with your new administrator's details, then click **Run**.
4. **Expected result:** `Success`. The user is now an active `super_admin` in `public.admin_profiles`.

### 19. Configure Site URL and Redirect URLs
Go to **Authentication → URL Configuration**:
- **Site URL:** `http://localhost:3000` (during local setup) or `https://<your-domain>` (in production).
- **Redirect URLs:** Add `http://localhost:3000/auth/callback` and `https://<your-domain>/auth/callback`.

### 20. Verify Tables & Storage
Confirm all migrations (`0001`–`0004`) and `seed.sql` succeeded in **Table Editor** and **Storage**.

### 21. Log Into the Admin Portal
Start the app (`npm run dev`) and visit `http://localhost:3000/admin/login` (or `https://<your-domain>/admin/login`) and sign in with your administrator credentials.
