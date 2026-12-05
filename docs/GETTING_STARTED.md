# Getting Started — The LYCK Co.

This guide walks you through setting up **The LYCK Co.** website and admin portal from scratch on your own computer and free-tier cloud accounts.

---

## 1. Prerequisites

Before you begin, make sure you have:

- **Git** (version control)
- **Node.js 22.x** (matching `@types/node` `^20`+)
- **npm** (included with Node.js)
- **A code editor** (such as VS Code)
- **Accounts** on:
  - [Supabase](https://supabase.com) (Database, Authentication, Storage)
  - [Cloudflare](https://dash.cloudflare.com) (Turnstile spam protection)
  - [Vercel](https://vercel.com) (Website hosting)

---

## 2. Clone & Install Dependencies

Open your terminal (Command Prompt / PowerShell on Windows, or Terminal on macOS/Linux) and run:

```bash
git clone <repository-url>
cd lyck-co
npm ci
```

> **Note:** Always use `npm ci` (rather than `npm install`) for a clean, repeatable install matching `package-lock.json`.

---

## 3. Step-by-Step Setup

### Step 1: Configure Supabase & Run Migrations
Follow [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) to:
1. Create a Free Supabase project (`Organization: The LYCK Co.`, `Project name: lyck-co-backend`).
2. Run the 4 SQL migrations (`0001`–`0004`) and `seed.sql` in exact order.
3. Disable public sign-ups and create your first `super_admin` user.

### Step 2: Configure Environment Variables
Copy the template file to create your local environment file:

- **Windows (Command Prompt):**
  ```cmd
  copy .env.example .env.local
  ```
- **macOS / Linux / PowerShell:**
  ```bash
  cp .env.example .env.local
  ```

Open `.env.local` and fill in your Supabase and Turnstile keys as explained in [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md). Never commit `.env.local` to Git.

### Step 3: Configure Cloudflare Turnstile
- For **local testing only**, `.env.example` provides Cloudflare's dummy test keys (`1x00000000000000000000AA` / `1x0000000000000000000000000000000AA`).
- For **production**, create a real Turnstile widget in Cloudflare and add your live domain (see [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)). Production builds block dummy test keys.

### Step 4: Start the Local Development Server
```bash
npm run dev
```

Open your browser to:
- **Public website:** `http://localhost:3000`
- **Admin login:** `http://localhost:3000/admin/login`

### Step 5: Test a Production Build Locally
```bash
npm run build
npm run start
```

> **Windows Note:** On some Windows setups, Next.js 16 Turbopack builds may encounter an IPC error; if `npm run build` fails on Windows, run `npx next build --webpack`.

---

## 4. Verification Commands

Run these checks before pushing any code changes:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

If any command fails, check [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for step-by-step solutions.
