# Environment Variables Guide — The LYCK Co.

All environment variables are templated in `.env.example` at the repository root. Never commit `.env.local` or real secret keys to GitHub or include them in source archives.

---

## 1. Creating Your Local Environment File

- **Windows (Command Prompt):**
  ```cmd
  copy .env.example .env.local
  ```
- **macOS / Linux / PowerShell:**
  ```bash
  cp .env.example .env.local
  ```

---

## 2. Variable Reference

| Variable | Required | Visibility | Where to Obtain | Local vs Production |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | **Required** | Public (safe in browser) | Supabase Dashboard → **Project Settings → API → Project URL** | Both local & Vercel |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Required** | Public (safe in browser, protected by RLS) | Supabase Dashboard → **Project Settings → API → Publishable key** (`sb_publishable_...`) | Both local & Vercel |
| `SUPABASE_SECRET_KEY` | **Required** | **CONFIDENTIAL (Server-only)** | Supabase Dashboard → **Project Settings → API → Secret key** (`sb_secret_...`) | Both local & Vercel (secret) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | **Required** | Public (safe in browser) | Cloudflare Dashboard → **Turnstile → Site Key** | Dummy key locally; real key in Vercel |
| `TURNSTILE_SECRET_KEY` | **Required** | **CONFIDENTIAL (Server-only)** | Cloudflare Dashboard → **Turnstile → Secret Key** | Dummy key locally; real key in Vercel |
| `NEXT_PUBLIC_SITE_URL` | Optional (Recommended in Prod) | Public | Your live custom domain (e.g., `https://thelyckco.com`) | Leave unset locally; set in Vercel when ready |
| `NEXT_PUBLIC_ALLOW_INDEXING` | **Required** | Public | Set `false` until client approves domain & content | `false` until launch approval |
| `NEXT_PUBLIC_MAP_URL` | Optional | Public | Google Maps **Share → Copy link** URL for the **office location** (Footer & `/contact`) | Optional override; defaults to the configured LYCK office map link if unset. Event locations automatically build Google Maps links from each event's venue/location. |

---

## 3. Security Rules

1. **Publishable vs. Secret Keys:**
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is intentionally exposed to the browser and is safe **only because** Row Level Security (RLS) is enabled on every Supabase table.
   - `SUPABASE_SECRET_KEY` and `TURNSTILE_SECRET_KEY` bypass RLS / verify spam tokens on the server. **Never** prefix them with `NEXT_PUBLIC_` and never paste them into client-side code or public chats.
2. **Production Turnstile Guard:** `src/lib/security/turnstile.ts` rejects Cloudflare dummy test keys (`1x0000...`) when `NODE_ENV === "production"`. Always provision real keys for your live domain.
