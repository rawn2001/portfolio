# Raounek Akremi — Portfolio & private admin

Bilingual (FR default / EN) portfolio with a private `/admin` dashboard.
**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind 4 · Framer Motion · Lucide · Supabase (Postgres, Auth, Storage, RLS) · Resend · Vercel.

All content (CV data in FR + EN) is already seeded from the latest CV. Nothing was invented: no GitHub/demo/certificate links exist unless you add them in `/admin`.

---

## 1. What you need to provide (only you can do these)

| What | Why | Where |
|---|---|---|
| A **Supabase** project | database, admin login, image/PDF storage | supabase.com |
| A **Resend** account | real email delivery of contact messages | resend.com |
| A **Vercel** account + a GitHub repo | hosting | vercel.com / github.com |
| Your **admin password** | chosen by you in the Supabase dashboard — none is hardcoded anywhere | step 3 below |

Until Supabase is configured the site runs in **preview mode** with the bundled CV data (the contact form then answers "unavailable"; it never pretends to send).

## 2. Run locally

```bash
npm install
cp .env.example .env.local   # fill it in (section 3 and 4)
npm run dev                  # http://localhost:3000  → redirects to /fr
```

Useful: `npm run typecheck`, `npm run lint`, `npm run build`, `npm run seed:sql` (regenerates `supabase/seed.sql` from `seed/data.ts`).

## 3. Supabase setup (≈10 min)

1. Create a project (choose a region near you, e.g. Frankfurt/Paris). Save the database password.
2. **SQL Editor → run `supabase/schema.sql`** (tables, constraints, Row Level Security, storage bucket `portfolio` and its policies). Safe to re-run.
3. **SQL Editor → run `supabase/seed.sql`** (loads your CV content; only fills empty tables, safe to re-run).
4. **Authentication → Users → Add user → Create new user**: your email + a strong password you choose, tick *Auto Confirm User*.
5. Edit the email in **`supabase/make-admin.sql`** and run it: this declares you as the only administrator (`admin_users`).
6. **Authentication → Sign In / Providers → Email → disable "Allow new users to sign up"** (there is no public registration).
7. **Project Settings → API**: copy the project URL, the `anon` key and the `service_role` key into `.env.local` / Vercel:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
   The service-role key bypasses RLS: it is only read by `app/api/contact/route.ts` on the server. Never prefix it with `NEXT_PUBLIC_`.
8. Generate a random `IP_HASH_SALT` (`openssl rand -hex 32`).

Then open `/admin`, sign in, and everything is editable.

## 4. Resend setup (real email delivery)

1. Create the Resend account **with the email `AKREMI.Raounek@esprim.tn`**, then *API Keys → Create* → `RESEND_API_KEY`.
2. Without a verified domain, Resend only lets you send from `onboarding@resend.dev` and (as far as I know — please check the Resend docs/dashboard) only **to the email of your own Resend account**. That is why the account must use the address that should receive messages. Keep `RESEND_FROM=Portfolio <onboarding@resend.dev>` and `CONTACT_TO_EMAIL=AKREMI.Raounek@esprim.tn`.
3. Optional, later: verify a domain you own in Resend, then set `RESEND_FROM=Portfolio <contact@yourdomain>`.
4. **How it behaves:** the message is **saved in the database first**, then emailed. The visitor sees "sent" only after the server confirmed. If the email provider fails, the message is still in `/admin/inbox` (status *failed*, with the provider error and a **Retry** button) and the visitor is told it was saved.
5. **Test it for real** after deploying: submit the form on the live site → you should receive the email (reply-to = the visitor) and see the message in `/admin/inbox` with status *sent*.

## 5. Deploy on Vercel

1. Push the project to a GitHub repository (`.env*` files are git-ignored; `.env.example` is committed).
2. Vercel → *Add New → Project* → import the repo (framework: Next.js, nothing to change). Choose the project name you want (e.g. `raounek` → `raounek.vercel.app` if free).
3. Add **all** variables from `.env.example` (Settings → Environment Variables) — set `NEXT_PUBLIC_SITE_URL` to the final URL — then redeploy.
4. Smoke test: `/` → `/fr`, language switch, CV download, `/admin/login`, contact form (step 4.5).
5. Optional: GitHub repo → *Settings → Variables → Actions* → `SITE_URL=https://…vercel.app` enables `.github/workflows/keepalive.yml` (see limits below).

## 6. Free-tier limits (checked in Dec 2026 — verify on the pricing pages before relying on them)

| Service | Free plan | Consequence for you |
|---|---|---|
| **Supabase** (supabase.com/pricing) | 2 active projects, 500 MB database, 1 GB file storage, 5 GB bandwidth, 50 000 MAU. **Projects are paused after 1 week of inactivity.** | Plenty for a portfolio. Compress images (≤ 10 MB enforced). A paused project makes the site fall back to bundled content and the contact form unavailable → the included keep-alive workflow pings `/api/health` (a real DB query) every 3 days; if you don't use GitHub Actions, un-pause from the dashboard or upgrade. |
| **Resend** (resend.com/pricing) | 3 000 emails/month, 100/day, 1 verified domain, 30-day logs. | Far above realistic traffic. Messages are in the database anyway. |
| **Vercel Hobby** (vercel.com/docs/plans/hobby) | Free, **non-commercial personal use only**; free `*.vercel.app` subdomain. | A personal portfolio fits. Don't run paid client work from it. |

## 7. Architecture

```
app/(site)/[lang]/…      public site (fr/en), ISR (revalidate 60 s + instant revalidation after each admin save)
app/(admin)/admin/…      private dashboard (Server Actions in actions.ts; every one re-checks auth)
app/api/contact          contact endpoint (validation, spam protection, DB, email)
app/api/health           keep-alive read query
proxy.ts                 "/" → /fr|/en (cookie), /admin guard (not the only guard)
lib/                     content loading (Supabase → fallback to seed), i18n dictionaries, validation, email
seed/data.ts             CV data FR+EN (single source of truth for seed.sql and preview mode)
supabase/schema.sql      tables, constraints, RLS, storage policies
```

* **FR/EN:** UI strings in `lib/i18n.ts`, content in `_fr`/`_en` columns, edited independently in `/admin`. Language is in the URL (`/fr`, `/en`) and a cookie; no machine translation at runtime.
* **Admin = logged in AND present in `admin_users`.** Checked in every admin page and every Server Action, and again by Postgres RLS (`is_admin()`).
* **Uploads:** browser → Supabase Storage (`portfolio` bucket, admin-only write, public read). jpeg/png/webp/avif/pdf only, 10 MB max, no SVG; type checked by MIME and by magic bytes in the browser, and re-checked on the server after upload (bad files are deleted). Replaced or deleted records remove their old file.

## 8. Security notes

* RLS on every table: the public can only read **published** content; writes are admin-only; `messages` and `admin_users` are not readable by the public at all.
* Contact endpoint: 20 KB body limit, same-origin check, zod validation, honeypot, minimum fill time, DB-backed limit (5/hour per salted-hash of IP, no raw IP stored), duplicate and double-click protection (idempotency token), optional Cloudflare Turnstile (`NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`), email-injection-safe headers.
* Secrets (`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`) are server-only. Login errors are generic.
* Headers: nosniff, frame deny, referrer policy, permissions policy, HSTS; `/admin` is `no-store` and `noindex`.
* **Known limitations:** no strict Content-Security-Policy (Next inline scripts make it non-trivial); rate limit by IP hash can be shared behind some mobile carriers; no 2FA unless you enable it in Supabase Auth.

## 9. What is verified, and what is not

Verified here (automated, details in the delivery message): schema + seed on real PostgreSQL (33 RLS/constraint tests); TypeScript and ESLint clean; production build; 41 browser end-to-end checks (Playwright/Chrome) covering contact form, language/theme persistence, admin login (wrong password, non-admin user), protected routes, CRUD for projects, profile, section visibility, reorder, publish/unpublish → public site, inbox (read/unread/search/delete), uploads (valid + fake file refused), logout; email-provider failure and missing-key paths.

**Not verified (needs your credentials):** real Supabase Auth/Storage, **real Resend delivery**, and Vercel deployment. The integration tests above ran against a local stand-in for the Supabase HTTP API (on a real Postgres with your RLS) and a mock Resend endpoint — so run the checklist in sections 4.5 and 5.4 on your live site.
