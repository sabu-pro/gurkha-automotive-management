# Development progress ? 4 December 2026

Latest: the owner applied the lifecycle migration and hosted checks passed; production release approval remains pending. See the final dated section for current results and blockers. Earlier sections are historical.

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

### Reminder readiness and record lifecycle � 4 December 2026

Current release status: implemented and tested locally, **not pushed or deployed**. The lifecycle migration is NOT applied remotely; deploy only after applying it in a coordinated release window. Earlier release entries describe previous deployments, not this change.

Completed this session:

- Reverified only the owner-confirmed Supabase project using its URL and successful existing credential access. The owner installed the Supabase plugin during this session; plugin discovery confirms installed=true, but no Supabase tools are exposed in this existing chat. Start a new chat in this repository with the installed/connected plugin to continue. No other project or public website was inspected.
- Read Netlify production configuration without printing credentials. Existing Supabase, Resend, sender and signing values match the local configuration. Disabled delivery is caused by the intentional `EMAIL_DELIVERY_ENABLED=false` flag, with `EMAIL_TEST_MODE=true`; these remain unchanged pending approval.
- Added the missing production `EMAIL_TEST_RECIPIENT` for the explicitly authorised address. Production readback confirms the variable is present; environment changes take effect on redeployment. No keys were rotated and no subscriptions purchased.
- Confirmed the existing published Netlify bundle contains `service-reminders`. Its authenticated production endpoint returned HTTP 200 with `disabled:true`. This proves endpoint availability, NOT execution of an actual scheduled invocation. Netlify is configured for 15-minute checks during Melbourne 09:00�16:59.
- Added server-only scheduler telemetry with staff-read RLS and service-only writes. The scheduler will record disabled heartbeats after release without claiming mail. The interface shows missing configuration names, delivery mode, last worker contact/outcome and provider IDs; it does not present manual endpoint contact as proof of cron execution. Missing telemetry schema fails closed before queue processing.
- Preserved atomic six-calendar-month scheduling, month-end clamping, snapshots, newer-service superseding, consent/opt-outs, frozen payloads, bounded retries and stable provider IDs. Existing real-record reminder review found no Pending/Processing/Failed queue entries; no customer email was sent.
- Owner explicitly approved deleting only the archived synthetic Demo customer after reviewing its exact ID and zero dependencies. Rechecked the identity, archive timestamp and dependency counts, wrote an approval audit, deleted exactly that customer with database FK protection, and recorded completion. Existing audit history and all other customer records/staff were retained.
- Owner authorised one synthetic email to a nominated address. At 00:06 Melbourne time on 4 December, Resend accepted it in one attempt; the repeated endpoint run sent zero emails. Provider event/inbox receipt is unverified because the existing key is sending-only. This test exercised the existing queue through an isolated local process against the confirmed database; it did not activate production delivery or test the new remote telemetry schema.
- Synthetic customer and vehicle were archived, consent withdrawn, generated staff membership disabled and Auth login banned. The sent reminder/completed job and audits are retained. New archive columns are not yet on the hosted database, so those two test history rows remain visible until the migration and subsequent archival. Initial cleanup exposed missing service-role EXECUTE permission on `normalise_phone`; cleanup was recovered through the synthetic authenticated staff session, then that session/account was disabled. The new migration fixes the helper grant. The test script now attempts every cleanup operation and records failures honestly.
- Implemented administrator-only archive/restore for customers, vehicles, jobs/history and reminders; reason, dependency review, confirmation dialog, audit and refresh. Archive cancels pending/failed reminders; restore never revives them. In-flight delivery blocks lifecycle changes. Active lists/search/dashboard exclude archived jobs; history/reminder lists include a recovery toggle.
- Implemented atomic administrator-only deletion of explicitly attested dummy/accidental leaf records. Dependencies block deletion rather than cascading. Completed jobs and any attempted/sent delivery history cannot be deleted; archive them. Direct staff archive updates are revoked so the audited RPC cannot be bypassed. The lifecycle transaction locks related tables and rejects a changed dependency review.

Actual final checks:

- ESLint and strict TypeScript: passed.
- Unit/domain/isolated PostgreSQL/worker endpoint tests: **53 passed**. Includes active membership, administrator enforcement, direct-write denial, stale dependency review, audit retention, historical protection, archive/restore, service helper grant, telemetry RLS, disabled/unauthorised worker behaviour, calendar-month and DST/retry regressions. Initial sandbox worker EPERM was resolved by an approved elevated rerun.
- Production build: passed after final confirmation-dialog change.
- Production-browser access suite: **4 passed** against a local production server (authentication boundary, protected APIs and mobile login).
- Synthetic responsive suite: **56 layouts passed** at 1440/1280/768/390px; existing interaction regressions passed. Additional new record-action checks passed at desktop/mobile: dependency review, confirmation cancellation/acceptance, success message and no overflow/browser exceptions. The first dialog check had a test-handler deadlock; correcting the handler produced both passes. Mobile record-action screenshot inspected.
- Actual controlled email: provider accepted one; duplicate run sent zero. Inbox receipt, actual hosted cron execution and hosted lifecycle migration/operations remain unverified.

Remaining release work:

1. Load the installed Supabase plugin in a new chat and complete any remaining Connect prompt for the confirmed project. Apply and verify `20261203090000_record_lifecycle.sql`, regenerate generated schema types (the typed overlay already describes additions), and archive the retained synthetic job/reminder without deleting delivery history.
2. Coordinate migration and one approved production release: migration revokes the old direct archive write path, and the new application requires its archive columns. Do not deploy code first. No new push/deploy approval has been assumed from historical approvals.
3. Verify a real Netlify scheduled invocation and a fresh disabled heartbeat in business hours. Confirm the authorised email arrived.
4. Review the queue again immediately before activation, then obtain separate owner approval for real customer delivery. Keep delivery disabled until then. The alternative Cloudflare scheduler remains unused.

No secrets, authorised recipient address, real customer records or private test artifacts were added to Git. Synthetic screenshots/test evidence remain in ignored output/. The exact PDF artwork limitations documented earlier are unchanged; PDF generation code was not modified.


### Hosted lifecycle migration verified ? 4 December 2026

The owner reported applying the migration manually. Their CLI login/link now provides access to only the confirmed project; plugin tools remain unavailable in this chat but are no longer a blocker.

- CLI migration history confirms all three local versions match remote, including `20261203090000`.
- Verified job/reminder archive columns, scheduler telemetry table, RLS enabled, anonymous RPC/table rejection, authenticated lifecycle RPC execution grant, revoked direct authenticated customer archive update, and service-role phone helper execution.
- Queue review: zero Pending/Processing/Failed entries. Telemetry has zero recorded executions because the new worker code has not been deployed; scheduled execution is still unverified.
- Completed retained synthetic email-test cleanup in a single transaction: archived only the verified test job and sent reminder, with audit entries and no deletion of historical evidence.
- Regenerated public TypeScript definitions from the confirmed hosted schema and removed the temporary schema overlay. Existing snapshot refinements remain.
- Owner-created `supabase/config.jsonc` and `supabase/.gitignore` were left intact and are not included in the agent commit.
- No GitHub push, production deployment, customer email activation or additional email test was performed. The deployed old archive action remains incompatible with the revoked direct archive privilege until this release is deployed.

The pending release is the reviewed lifecycle/reminder update from local commit `55af6a5` plus this schema-verification follow-up. Next: obtain explicit approval to push the reviewed commits to GitHub/main and deploy once to the existing Netlify management site, with delivery disabled. Then verify deployed workflows and a genuine scheduled disabled heartbeat; inbox receipt and later customer-email activation still need owner confirmation/approval.

Fresh verification after schema regeneration: ESLint, strict TypeScript, all 53 automated tests and the production build passed. Earlier browser/layout checks remain applicable; no runtime UI logic changed in this follow-up.

### Lifecycle/filter and PDF verification — 5 December 2026

- Supersedes the earlier pending-release note: Netlify metadata confirms commit `680f445` was already live. All three hosted migrations match this repository in project `pvpvgbxtgbowwjenuwmn`; no new schema migration is required. The initial assumption that production still used the old archive action was disproved by deployment metadata.
- Hosted `archived_at` is `timestamp with time zone` on customers, vehicles, job_cards and service_reminders. The existing SQL predicates were correct; customer/vehicle toggle text described the next action rather than the selected view. Replaced it with two explicitly labelled links and `aria-current`. Added missing archived-reminder exclusions to dashboard queries.
- Existing audited lifecycle RPCs passed persisted synthetic archive/restore and non-admin rejection checks. FK RESTRICT, dependency review, transaction locking, completed-job protection and attempted-delivery protection remain intact. No RLS or authorisation changes. Linked records intentionally block deletion; eligible accidental children must be removed individually first.
- Synthetic query evidence: customer `c7c0b92a-a9f3-4dcf-b2ae-b0597f03cee5`, vehicle `e2fa1822-ec27-4c3d-b26c-ffb9b644ca43`, job `82246538-ec77-4797-a306-03b86d3e2973`. After archive, `archived_at IS NULL` returns `[]`; no archive predicate returns each respective ID with a timestamp (customer example `2026-12-04T13:07:02.064671+00:00`). After restore the value is NULL and both queries return the respective ID. Full synthetic evidence is ignored in `output/lifecycle-query-evidence.json`.
- PDF root cause: generator referenced absent `gurkha-logo.png` and silently used text. It now embeds exact bytes of sidebar asset `gurkha-logo-ui.png`; missing artwork fails explicitly. Build trace includes original artwork and fonts. Optional watermark handling and layout are preserved; a separate authoritative watermark asset has never been supplied.
- Checks: lint, TypeScript, 53 regression tests and production build passed. Four access browser tests and the new persisted lifecycle browser test passed against local production code, including confirmation cancellation, archive/restore after reload, both filters, dashboard counts, preview/print URL and downloaded PDF. Initial browser runs needed a longer hosted-auth timeout and fixture reset after interrupted runs; the sequential rerun passed.
- Three synthetic PDFs (1, 1 and 6 A4 pages) passed embedded-logo, page-number and bounds checks; first and continuation pages visually inspected. Preview/download endpoint responses passed. No real emails sent or email configuration changed. Automatic review blocked reading Netlify environment values; deployment metadata was inspected instead.
- Owner explicitly approved deletion of only the three synthetic IDs above. Owner-created Supabase CLI config files remain untouched and excluded from agent commits.

Release verified: application commit `63e8920dbc7503561b927b37ada24734340cea6a` pushed to GitHub/main; Netlify production deployment `6b12bb96290f222feb0e2982` is `ready` with no error. All **5 live browser tests passed** on https://gurkha-automotive-management.netlify.app, including customer/vehicle/job archive and restore, refresh persistence, confirmation cancellation, dashboard counts, both filter views, PDF preview/download/print source and approved deletion in dependency order. Subsequent hosted SQL returns `[]` for both active and include-archived queries for all three deleted IDs, with exactly one retained DELETE audit per record. No completed history or real records were deleted. Synthetic administrator membership is disabled and its Auth login banned.

Actual live preview and download PDFs were rendered and visually inspected. Their embedded 522×137 logo pixels exactly match the sidebar PNG; automated checks now compare pixels as well as dimensions, bounds and pagination. Five PDF artifacts / ten pages passed. Production runtime asset loading is verified, not inferred from a local sample. Physical printer hardware was not exercised; the application's print action uses this verified PDF. No task-blocking deployment issue remains. A follow-up evidence/test-only commit uses `[skip ci]` to avoid a second production deployment.

### Production reminder configuration — 5 December 2026

- Root cause of the incomplete-sender warning: readiness used a bare-address validator on Resend's valid `Name <address>` format. Sender validation now accepts one bare/named mailbox and rejects malformed addresses, extra mailboxes and control-character injection. Worker and UI share the validator; warnings are not suppressed.
- Production inspection (values never logged) confirmed the owner's existing sender, API key matching local configuration, and all required keys in production Functions scope. `EMAIL_DELIVERY_ENABLED=false` and `EMAIL_TEST_MODE=true` are intentional flags, independent of the incorrect warning. No key/domain change is needed. The configured test recipient matches the previously authorised recipient.
- Previous successful delivery ran through a local dev worker using `.env.local`, not the hosted Netlify worker, although the credentials match production. New controlled test used production configuration fetched in memory: one synthetic email accepted by Resend, one attempt, repeated worker run sent zero. Completion `2026-05-31` automatically created a reminder for `2026-11-30` (six calendar months, month-end clamp). Synthetic records archived and login disabled; completed/delivery/audit history retained. Provider event/inbox confirmation is unavailable with the restricted sending key.
- Fresh queue review after cleanup: zero Pending, Processing or Failed reminders. Customer-delivery approval requested before changing flags. Production deployment remains pending at this commit.
- Scheduler now contacts the authenticated worker every 15 minutes, requesting heartbeat-only outside Melbourne 09:00–16:59. Overnight checks cannot claim/send mail. This permits genuine scheduled runtime verification without overnight customer delivery. Disabled worker diagnostics expose only missing variable names to authenticated callers. UI accurately describes the schedule.
- Final local checks: lint, strict TypeScript, all 64 tests and production build passed. Includes named sender acceptance, malformed/injected sender rejection, shared worker validation, disabled/heartbeat-only no-claim behaviour, DST/business hours, SQL calendar scheduling, consent, retry/idempotency and historical protections. Hosted execution and one deployment are still to be verified; no real customer delivery enabled yet.

### Reminder release completed — 7 December 2026

- Owner explicitly approved real customer delivery and confirmed receipt of the first controlled test. Production now has `EMAIL_DELIVERY_ENABLED=true`, `EMAIL_TEST_MODE=false`. Sender/domain/API key and other secrets are unchanged. Required variables were verified in production Functions scope without exposing values.
- Application commit `2a9da21bcaeb628ddd021ec478089f3b3de80a02` is on GitHub/main. One Netlify production deployment, `6b12c2faa6f2e2e3577bfad8`, is ready with no error. No additional application deployment was needed when work resumed.
- Hosted Netlify worker test completed at `2026-12-07T11:54:52Z`: one synthetic reminder accepted by Resend in one attempt; repeated invocation sent zero. Automatic six-calendar-month scheduling again produced `2026-11-30` from completion `2026-05-31`. Only the previously authorised test recipient was addressed. Synthetic records are archived and test logins disabled; service, delivery and audit history retained.
- Live authenticated UI verified: sender warning absent, customer delivery enabled, scheduler health-check wording correct. Production scheduler telemetry recorded a successful scheduled overnight heartbeat at `2026-12-07T11:45:33Z` (22:45 Melbourne), before these manual tests, with zero claims/sends/failures. This verifies scheduler execution with production credentials while overnight delivery remains suppressed.
- Pending/Processing/Failed queue was empty before the hosted test. Existing 64-test, lint, TypeScript and production-build passes apply to the unchanged deployed code. The sending-only API key cannot fetch provider delivery events; owner confirmed the earlier test inbox receipt, while final hosted-test inbox receipt has not been independently confirmed. No implementation/deployment blocker remains. This evidence-only follow-up uses `[skip ci]` to preserve the requested single deployment.
