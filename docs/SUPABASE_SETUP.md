# Supabase Setup Guide (Beginner-Friendly) — The LYCK Co.

This guide walks you through every manual step required in the Supabase Dashboard to connect the Phase 2 backend, database, storage, and Admin Portal.

---

## 1. Create Your Supabase Account & Free-Tier Project

1. Open [https://supabase.com/dashboard](https://supabase.com/dashboard) and sign in (GitHub or email).
2. Create an Organization (e.g., **The LYCK Co**).
3. Click **New Project** and enter:
   - **Project Name:** `lyck-co-backend`
   - **Database Password:** Generate a strong, unique password and save it in a password manager (never commit it to Git).
   - **Region:** **Mumbai (ap-south-1)** (recommended for India / Asia/Kolkata).
   - **Plan:** **Free** (₹0 / $0, no credit card required).
4. Wait 1–2 minutes for the project to finish provisioning.

---

## 2. Locate Your API Keys & Create `.env.local`

1. In your Supabase project, go to **Project Settings → API Keys** (or **Connect**).
2. Copy:
   - **Project URL** (looks like `https://abcdefghijkl.supabase.co`)
   - **Publishable Key** (`sb_publishable_...`)
   - **Secret Key** (`sb_secret_...`) — **keep this strictly secret!**
3. In the root of your project (`C:\Users\Jayaprakash\Desktop\lyck-co`), create a file named `.env.local` based on `.env.example`:

```env
NEXT_PUBLIC_ALLOW_INDEXING=false

NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
SUPABASE_SECRET_KEY=sb_secret_YOUR_SECRET_KEY

# Cloudflare Turnstile (Localhost testing keys — replace before production)
NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
```

4. Verify `.env.local` is ignored by Git:
   ```cmd
   git check-ignore .env.local
   ```
   It should output `.env.local`.

---

## 3. Run the Database, RLS, Storage, and Seed SQL

1. In the Supabase Dashboard, open **SQL Editor → New Query**.
2. Run each file **in exact order**:
   1. Open `supabase/migrations/202612020001_initial_schema.sql`, paste its entire contents, and click **Run**.
   2. Open `supabase/migrations/202612020002_rls_and_storage.sql`, paste its entire contents, and click **Run**.
   3. Open `supabase/seed.sql`, paste its entire contents, and click **Run**.
3. Verify in **Table Editor** that all 14 tables exist (`admin_profiles`, `site_settings`, `brands`, `pages`, `services`, `events`, `media`, `banners`, `announcements`, `enquiries`, `jobs`, `applications`, `seo_metadata`, `audit_logs`) and that **RLS** is enabled on every table.
4. Verify in **Storage → Buckets** that 3 buckets exist:
   - `website-media` (**Public**)
   - `draft-media` (**Private**)
   - `resumes` (**Private**)

---

## 4. Configure Authentication (Disable Public Sign-Ups)

1. Go to **Authentication → Sign In / Providers** (and **Authentication → Settings**):
   - **Email** provider: **Enabled**
   - **Allow new users to sign up**: **Disabled** (critical — only manually created admins should exist!)
   - **Anonymous sign-ins**: **Disabled**
   - **Phone / Google / OAuth**: **Disabled**
2. Go to **Authentication → URL Configuration**:
   - **Site URL:** `http://localhost:3000`
   - **Redirect URLs:** Add `http://localhost:3000/auth/callback`

---

## 5. Create Your First Super Admin Account

1. Go to **Authentication → Users → Add User → Create New User**.
2. Enter the admin email and a strong password, and **enable Auto Confirm User**.
3. Copy the newly created **User UID** (UUID) from the Users table.
4. Open `supabase/bootstrap-admin.sql.example`, replace the placeholder UUID, email, and full name, and run it in **SQL Editor**:
   ```sql
   INSERT INTO public.admin_profiles (id, email, full_name, role, is_active)
   VALUES (
     'YOUR-COPIED-USER-UID',
     'your-admin@example.com',
     'Your Name',
     'super_admin',
     TRUE
   )
   ON CONFLICT (id) DO UPDATE SET role = 'super_admin', is_active = TRUE;
   ```

---

## 6. Start & Verify Locally

1. Run the development server:
   ```cmd
   npm run dev
   ```
2. Visit [http://localhost:3000/admin/login](http://localhost:3000/admin/login) and sign in.
3. Test editing content in **Website Content**, **Business Divisions**, and **Website Settings**.
4. Visit [http://localhost:3000/contact](http://localhost:3000/contact) and submit a test enquiry, then verify it appears in **Admin → Customer Enquiries**.

---

## 7. Monitoring Free-Tier Usage

- In Supabase Dashboard, check **Project Settings → Usage** regularly for:
  - **Database size** (500 MB limit)
  - **Storage size** (1 GB limit)
  - **Egress bandwidth**
- Note: Supabase Free-tier projects may pause after **7 days of inactivity**. You can unpause anytime from the Supabase Dashboard.
