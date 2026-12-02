# Gurkha Automotive Management

Private workshop application for customer records, vehicles, digital job cards, service history and consent-based service reminders. Hosted on Netlify Free with Next.js App Router, TypeScript, Supabase and Resend.

**Dedicated Supabase project:** `pvpvgbxtgbowwjenuwmn`. Do not use the existing public website's database. The owner confirmed this project and the address **23 Whitehill Avenue, Sunshine North**.

## Local development

Use Node 24 LTS and npm. Install with `npm ci`. Copy `.env.example` to `.env.local` if it does not already exist, and fill the values there. Never paste secret keys into chat or commit them. Run `npm run dev`, then open http://localhost:3000.

The application uses real Supabase records, not seeded demo data. Without configuration it shows the branded sign-in page and fails closed. A Supabase Auth account also needs an active `staff_profiles` membership. See [deployment setup](docs/DEPLOYMENT.md) for initial admin provisioning.

## Features

- Email/password login, reset, session refresh, active staff checks and administrator-only access controls.
- Customer and vehicle creation, editing, archival, duplicate warnings, indexed global search and linked profiles.
- Five-section job cards, pending/in-progress saves, historical snapshots, optimistic concurrency, database-generated numbers, atomic completion and audited admin corrections.
- Live counts and recent/open jobs, paginated/filterable service history.
- Server-generated A4 PDFs with preview, download and browser printing; continuation pages for long notes. PDF endpoints are staff-only and never publicly cached. The exact original logo and watermark still require the missing reference image.
- Calendar-month reminders, consent withdrawal, opt-out confirmation, superseding, rescheduling, cancellation, frozen delivery payloads, leased queue processing and bounded retries.
- Resend HTML/plain-text mail, safe test mode and disabled delivery by default. Netlify scheduled function runs independently of the laptop during Melbourne business hours.
- Installable manifest and generated text icons; confidential records are never cached for offline use.

## Checks

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm run test:pdf
```

Database integration tests run actual PostgreSQL in PGlite with Supabase-style roles and synthetic data. They do not modify the hosted database. The default browser checks cover unauthenticated routes and layout. With explicit owner approval, `RUN_LIVE_TESTS=true npm run test:e2e` also creates temporary staff/non-staff accounts and exercises the live customer/vehicle/job/PDF/reminder workflows, then archives its synthetic records and disables its test accounts, preserving audit history. Those live tests have passed against the confirmed development project. Never run them against another project or real customer data without approval. PDF fixtures are generated under ignored `output/pdf/`; `python scripts/verify-pdfs.py` checks A4 dimensions, page numbering, text bounds and long-note preservation using PyMuPDF.

## Repository map

| Path                  | Purpose                                                     |
| --------------------- | ----------------------------------------------------------- |
| `src/app/(workshop)`  | Protected six-module workspace and server actions           |
| `src/lib/supabase`    | User-session and server-only service clients                |
| `src/lib/email`       | Email templates, signed opt-out tokens, queue orchestration |
| `src/components/pdf`  | Reusable saved-record PDF document                          |
| `supabase/migrations` | Reproducible schema, permissions and indexes                |
| `netlify/functions`   | Scheduled reminder trigger; schedule in `netlify.toml`      |
| `tests`               | Validation, PostgreSQL and browser tests                    |
| `docs`                | Deployment, staff, backup and security guides               |

Read [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md) for actual verification results and unfinished external setup. No remote push, production deployment or customer email is performed without owner approval; GitHub pushes trigger Netlify; a legacy Vercel integration may also remain connected.
