# Development progress — 2 December 2026

## Current status

### Netlify migration in progress

- Owner authorised Netlify Free configuration, GitHub push, deployment and synthetic tests. The mistakenly supplied alternative Supabase reference was withdrawn. `.env.local`, MCP URL, service-key project claim, successful key authentication, management table names/RLS and migration history all confirm `pvpvgbxtgbowwjenuwmn`.
- Netlify CLI authenticated and linked existing site `412e7e8f-c817-407d-8d12-01acd0d990aa`, `gurkha-automotive-management`, team `sabutsunar97`, with the correct GitHub repository/main branch. Confirmed URL: `https://gurkha-automotive-management.netlify.app`.
- Initial writes specifying Builds/Functions scopes silently failed because scope restriction requires Pro. Reconfiguring the 11 existing application/provider variables in production only with Free-plan default scopes; readback verification is required. `EMAIL_DELIVERY_ENABLED=false`, `EMAIL_TEST_MODE=true`. No real email sent, subscription purchased, new project created, or unrelated website modified.
- Added Netlify build/schedule configuration, disabled-by-default Melbourne business-hours scheduled function, scheduler tests, Netlify client-IP support, deployed-browser test targeting, and non-destructive synthetic-test archival/account disabling.
- Fresh lint, typecheck, 41 tests and production build passed. Four local production-browser access tests passed; initial dev-mode run had a PDF-route compilation timeout. Three synthetic PDF fixtures passed dimensions, pagination, text-bounds and long-note checks.
- Supabase Auth URL update remains pending: scoped MCP has no Auth configuration method, browser host is unavailable. Owner requested autonomous fix; no change is claimed. Original PDF artwork and production password-reset email delivery remain unverified.
- Automatic approval review rejected optional `netlify init` agent-tool setup because it could create/reconfigure projects. Existing-project CLI linking and environment configuration succeeded independently; no new Netlify skills/MCP integration installed.
- Production rebuild, deployed synthetic workflows and final GitHub push verification are pending at this checkpoint.

The six-module application, hosted database schema, staff authorisation, saved-record workflows, PDF generation and reminder queue are implemented. Local production builds and live synthetic workflow tests pass. This is ready for owner review, **not yet signed off for production**. The owner-authorised GitHub push to `origin/main` succeeded on 2 December 2026. No Vercel deployment, scheduler deployment or real-customer email has been performed by this agent.

## Confirmed scope

- Owner authorised the GitHub push on 2 December 2026. Pre-push verification passed: lint, typecheck, 34 unit/database tests, and production build. Initial sandbox restrictions blocked Git fetch and Vitest workers; both succeeded with elevated execution. GitHub had no remote branches before this push. Git confirmed successful creation of `origin/main`.

- Repository: `sabu-pro/gurkha-automotive-management`; workspace `C:\Users\sabut\Downloads\GAMS`.
- Dedicated Supabase project: `pvpvgbxtgbowwjenuwmn`, explicitly confirmed by the owner. No other project or public website was accessed.
- Business address: **23 Whitehill Avenue, Sunshine North**, confirmed by owner.
- Owner authorised synthetic test account/record creation and cleanup, administrator provisioning, and one test reminder to their nominated address.
- Original job-card reference image, logo and watermark have not been supplied. No replacement logo was fabricated.

## Implemented

1. Next.js 16.4.6 App Router, strict TypeScript, React, Tailwind, Lucide, pinned npm dependencies and lockfile. Responsive forest-green workspace, six primary modules, loading/error/empty states, mobile navigation and manifest icons.
2. Supabase SSR authentication, password reset/update routes, logout, active staff checks, admin controls and durable login/reset rate limiting. Server-only service client. Owner administrator account provisioned with a random private password that was not saved or displayed; use the reset flow after Auth redirects/SMTP are configured.
3. Customer/vehicle create/edit/detail/archive, consent timestamps, duplicate warnings and vehicle uniqueness constraints. Database-side debounced global search, searchable customer selection and linked histories.
4. Five-section job cards with database-generated numbers, submission idempotency, row locking, optimistic version checks, historical customer/vehicle snapshots and audited administrator corrections. Completed status/date cannot be casually changed.
5. Real-data dashboard, paginated service history and status/date/customer/registration/job-number filters.
6. Atomic calendar-month reminder creation, newer-service superseding, consent/ownership/archive cancellation, manual reschedule/cancel/safe retry, signed opt-out confirmation, service-only leased queue, frozen payloads, stable provider keys, retry cutoff and bounded attempts.
7. Resend HTML/plain-text templates, protected processing endpoint, disabled-by-default delivery and explicit test mode. Cloudflare schedule runs during Melbourne business hours with DST-aware gating and retry opportunities.
8. Authenticated server-side A4 PDFs with actual preview/download/print actions, embedded open-source fonts, continuation pages and reliable page numbering. On-demand only; no public storage or third-party PDF API.
9. CI configuration, deployment guide, staff guide, security review and backup/recovery procedure.

## Hosted database

Initially inspected: empty public schema and no migrations. Applied and verified:

- `20261202050421_gurkha_management_initial.sql`
- `20261202050607_gurkha_security_and_search_indexes.sql`

Local migration filenames match the hosted migration history. Generated TypeScript schema types are committed with typed clients. All six application tables have RLS; anonymous access is revoked. Staff have restricted operational grants, and privileged RPCs check membership/admin roles internally. The pg_trgm extension was relocated to `extensions` after the security review. Three intentional authenticated SECURITY DEFINER advisor notices remain documented in `docs/SECURITY_REVIEW.md`.

Synthetic customer/vehicle/job/reminder and temporary Auth accounts were removed after testing. The owner's administrator account remains. Job numbers may have gaps from tests; sequences were not reset.

## Actual verification

| Check                                                    | Result                                                                                                                                 |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript strict checking                               | Passed                                                                                                                                 |
| ESLint                                                   | Passed, zero warnings in final source check                                                                                            |
| Production build                                         | Passed                                                                                                                                 |
| Unit + PostgreSQL integration                            | 34 passed                                                                                                                              |
| Browser suite                                            | 6 passed, including authorised live workflow tests                                                                                     |
| Dependency audit                                         | Zero reported vulnerabilities after patched/pinned dependencies                                                                        |
| PDF generation                                           | Short, pending/optional-field and long-note synthetic fixtures generated                                                               |
| PDF structure                                            | Normal/pending: 1 A4 page each; long: 6 A4 pages; final notes and page numbers preserved; text bounds passed                           |
| Visual inspection                                        | Desktop/mobile login, live dashboard, normal PDF and all six long-PDF pages inspected                                                  |
| Authorised reminder test                                 | Resend accepted one synthetic email in one attempt; repeated processing sent zero duplicates. Inbox receipt awaits owner confirmation. |
| Hosted backup restore / physical printer / deployed cron | Not tested; external setup required                                                                                                    |

Database tests include anon/non-staff denial, privilege escalation denial, staff writes, vehicle duplicates, search, month-end/leap-year dates, transaction rollback, idempotent visits, snapshot preservation, admin corrections, stale updates, superseding/backfills, consent withdrawal, reminder rescheduling/cancellation, delivery leases, frozen payloads, expired uncertain retry prevention and inactive staff denial.

Live browser tests cover rejected credentials/non-staff login, successful staff login, customer creation/editing, vehicle creation, pending/in-progress/completed visits, private PDF download, historical snapshot preservation, database search, reminder creation and logout. Tests discovered and fixed a completion redirect race. These are development-project results, not a claim about a deployed Vercel environment.

## Remaining owner/provider work

- Vercel setup attempt: confirmed the GitHub push automatically deployed commit `01ee9e5`, but the project was configured as Other with no environment variables. Linked this repository to the existing management project and set Next.js, Node 24, `npm ci`, and `npm run build`. No new deployment was triggered during this setup. The owner explicitly approved credential transfer after the initial automatic approval rejection. Uploaded 11 production variables to the management project, including existing Supabase/Resend/signing credentials, the exact app origin, and EMAIL_DELIVERY_ENABLED=false / EMAIL_TEST_MODE=true. The existing deployment predates these settings and needs rebuilding after the hosting-plan blocker is resolved. The current team uses Hobby; a commercially permitted plan is still required. Supabase production Auth URLs and deployed smoke tests remain pending.

- Sender permission issue resolved by using `service@mail.gurkhaautomotive.com.au`, matching the key's permitted domain. At 16:43 Australia/Sydney on 2 December 2026, Resend accepted the one authorised synthetic test email. A second queue run sent zero emails, and all test fixtures were removed. The sending-only key cannot retrieve delivery events, so inbox receipt still needs owner confirmation. Normal delivery remains disabled outside the isolated test process; production email and scheduler activation still require approval.
- Supply the original job-card image/logo/watermark. Exact branded reproduction and comparison cannot be signed off without it. Current text branding is a temporary fallback.
- Configure Supabase Auth Site URL, callback allowlist, production SMTP, public sign-up settings and session policy; verify owner password reset on the final domain.
- Add production environment variables in Vercel, confirm commercially permitted hosting, approve deployment, and complete production smoke tests. A push may trigger the connected Vercel deployment.
- Deploy/configure Cloudflare scheduler and monitor failures after approval.
- Configure encrypted off-site backups and alerts, then perform an isolated hosted restore drill. The recovery guide is implemented documentation; recovery is not yet proven.
- Confirm physical A4 printing and final artwork before using job cards operationally.

## Review artifacts

### UI redesign — 3 December 2026

Initially reviewed on `design/workshop-ui-refinement`; subsequently merged and released with owner approval (see release record below).
Applied the requested Unslop skill (Damir Sokolovsky, CC BY 4.0), installed in the
repository's ignored `.agents/skills/unslop` directory. No third-party scripts executed.

The original supplied logo is now cropped and integrated into sidebar, mobile and login
branding without changing its artwork. Geist is self-hosted with its license. Shared CSS
improves all six modules, forms, details, tables, status text, empty/loading/error states
and PDF dialog chrome. Added keyboard navigation, search clear/loading feedback,
reduced-motion support, and readable scrolling tables. PDF generation is unchanged.

Actual checks for this branch:

- ESLint: passed without warnings; strict TypeScript: passed.
- Unit/domain/isolated PostgreSQL tests: **41 passed**. Initial sandbox worker launch
  failed with EPERM; the approved rerun completed successfully.
- Actual Next.js browser access suite: **4 passed**, including private route/API rejection
  and desktop/mobile login.
- Isolated synthetic visual suite: **56 layouts passed** across 1440, 1280, 768 and 390px,
  with no page overflow or browser exceptions. Menu focus/Tab/Escape, search, reduced motion
  and PDF dialog close/focus checks passed. Desktop/mobile screenshots visually inspected.
- Production build: passed after UI and accessibility refinements.
- Checked core text/action/status contrast pairs: **5.09:1–12.08:1**.

Review: `http://127.0.0.1:3001/dashboard` (run `node scripts/design-preview.mjs` if stopped).
This preview uses actual UI components with synthetic records and stubbed writes; it is
not a production route or an authentication bypass. Before/after screenshots and verification
JSON are in ignored `output/design/`. See `docs/UI_REDESIGN.md` for files, palette and methodology.

No production data, remote schema, credentials, email settings, Netlify configuration or
business operations were changed. Authenticated remote workflows were not rerun during this
frontend pass; functional confidence comes from the existing tests and unchanged server code.
The screenshot-resolution logo remains the artwork quality limit. No full screen-reader or
physical-print certification is claimed. Earlier deployment-document edits were preserved.

Ignored local `output/` contains synthetic PDFs, desktop/mobile screenshots and the live workflow result. These contain no real customer records and are not committed. `.env.local` contains owner-supplied secrets and is ignored. No password or service key is printed in project documentation.


### Approved UI production release ? 3 December 2026

The owner approved pushing all reviewed changes to GitHub/main and deploying to the
existing Netlify management site. Fresh lint, typecheck, 41 tests and the production
build passed. GitHub main was unchanged from the redesign base. The Alex Morgan/demo
records belong only to the isolated local preview script: production layouts use the
authenticated active staff profile and Supabase records. No dummy account is injected
into the application. No database cleanup or real email delivery is part of this release.
Released successfully: commit `20d5bf39593e390077c26c4fa64f04829465cb5a` was
pushed to GitHub/main and published by Netlify production deployment
`6b10253ba8512ebb8db9d7d2` (state `ready`, no deployment error).
The published application is https://gurkha-automotive-management.netlify.app.

Post-deploy checks: all four browser access tests passed on the live origin
(desktop/mobile login, private redirects, protected APIs/scheduler and reset navigation).
The original logo loaded through the production image route. Local production browser
bundles contain none of the isolated preview fixture names. Production configuration
readback confirmed EMAIL_DELIVERY_ENABLED=false and EMAIL_TEST_MODE=true.
The isolated localhost:3001 preview was stopped to avoid confusion with the live app.
No administrator password was requested or used, and authenticated account data was not
inspected during these read-only deployment checks. The production layout resolves the
name/role from the authenticated active staff profile; dummy identities are not injected.
A documentation-only follow-up records these results without rebuilding application code.
