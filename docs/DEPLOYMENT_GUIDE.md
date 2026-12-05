# Deployment & Cloudflare Turnstile Guide — The LYCK Co.

**Hosting Stack:** Vercel (native Next.js 16 runtime, Node.js 22) + Client Custom Domain.

---

## 1. Cloudflare Turnstile Setup (Free Tier)

Cloudflare Turnstile protects `/contact` and `/careers` forms from spam without charging any fee.

1. Sign in to [dash.cloudflare.com](https://dash.cloudflare.com) (free account).
2. Open **Turnstile** in the left sidebar → click **Add widget**.
3. Enter a widget name (e.g., `The LYCK Co. Website`).
4. Under **Hostname Management**, add your custom domain (and `*.vercel.app` preview/staging hostname if needed; `localhost` for local dev with real keys, though `.env.example` provides dummy test keys for local dev).
5. Select **Managed** widget mode → click **Create**.
6. Copy the **Site Key** (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`) and **Secret Key** (`TURNSTILE_SECRET_KEY`).

> **Important:** `src/lib/security/turnstile.ts` blocks dummy test keys (`1x0000...`) in production (`NODE_ENV === "production"`). Always use real keys in Vercel.

---

## 2. Deploying on Vercel

1. Sign in to [vercel.com](https://vercel.com).
2. Click **Add New → Project** and import the private repository from GitHub.
3. Select the **`main`** branch.
4. Verify the build settings (auto-detected for Next.js 16):
   - **Framework Preset:** `Next.js`
   - **Build Command:** `npm run build`
   - **Node.js Version:** `22.x` (Project Settings → General)
5. Add all environment variables from [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY` (server-only secret)
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
   - `TURNSTILE_SECRET_KEY` (server-only secret)
   - `NEXT_PUBLIC_SITE_URL` (`https://<your-domain>`)
   - `NEXT_PUBLIC_ALLOW_INDEXING` (`false` until launch approval, then `true`)
   - *(Optional)* `NEXT_PUBLIC_MAP_URL` *(only needed to override the office Google Maps link in the Footer & `/contact`; event locations generate map links automatically from each event's venue/location)*
6. Click **Deploy** and wait for the build to succeed.

---

## 3. Custom Domain & Search Indexing

1. In Vercel: **Project → Settings → Domains → Add Domain**, enter your custom domain, and configure the DNS records at your domain registrar as instructed by Vercel.
2. Set `NEXT_PUBLIC_SITE_URL` in Vercel **Environment Variables** to `https://<your-domain>`.
3. In **Supabase → Authentication → URL Configuration**, set **Site URL** to `https://<your-domain>` and add `https://<your-domain>/auth/callback` to **Redirect URLs**.
4. In **Cloudflare → Turnstile → Widget Settings**, confirm `<your-domain>` is listed under **Allowed Hostnames**.
5. Verify public pages (`/`, `/about`, `/services`, `/events`, `/careers`, `/contact`) and `/admin/login`.
6. When ready for search engines, set `NEXT_PUBLIC_ALLOW_INDEXING=true` in Vercel, enable **Allow Indexing** in `/admin/settings`, and redeploy.
