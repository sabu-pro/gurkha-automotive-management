# Netlify Free and provider setup

## Release boundary

The existing Netlify project `gurkha-automotive-management` is linked to `sabu-pro/gurkha-automotive-management`, branch `main`. Production URL: https://gurkha-automotive-management.netlify.app. Project ID: `412e7e8f-c817-407d-8d12-01acd0d990aa`. The owner authorised configuration, synthetic testing, commits, pushes, and deployment for this migration. A push triggers Netlify; a legacy Vercel integration may also remain connected. Do not enable real customer delivery until an authorised test has succeeded and the release checklist is complete.

Use the existing Netlify Free plan. Do not create another project, purchase subscriptions, or enable paid add-ons. Monitor Free plan usage; deployment and function availability remain subject to account quotas. The old Vercel plan restriction is not a Netlify requirement.

## Supabase

1. Open only project `pvpvgbxtgbowwjenuwmn`. Its URL is `https://pvpvgbxtgbowwjenuwmn.supabase.co`.
2. The initial and hardening migrations were applied during development. Before applying anything else, inspect existing schema and migration history. Never reset this project. Keep all future changes as additive migration files.
3. Project Settings → API Keys: obtain the publishable key and server-only service-role/secret key. Put the publishable key in `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; put the server key in `SUPABASE_SERVICE_ROLE_KEY`. The latter variable accepts the appropriate secret key as well as the legacy service-role key. Never prefix it with `NEXT_PUBLIC_`.
4. Authentication → Sign In / Providers: enable email/password and disable public sign-up. Set a strong password policy and provider-side rate limits. Configure production SMTP for password-reset delivery; the default development sender is not a production email service.
5. Authentication → URL Configuration: set Site URL to the exact Netlify/custom origin. Set Site URL to `https://gurkha-automotive-management.netlify.app`. Add `https://gurkha-automotive-management.netlify.app/auth/callback` and `https://gurkha-automotive-management.netlify.app/auth/callback?next=/update-password` plus the local development callback as redirect URLs. Avoid broad production wildcard redirects.
6. Set suitable session lifetime/idle policy using features available on your plan. Inactive staff are denied even while their Auth session remains valid.

## Provision the first administrator

The owner-requested administrator has already been provisioned in the confirmed development project. Do not create a duplicate. No password was printed or stored; configure Auth callbacks/SMTP, then use Forgot your password to choose the owner's private password. The following procedure is for a fresh environment or future authorised accounts.

Create the owner in Supabase Authentication → Users with a private, strong password. Do not create a default account or commit credentials. Copy that user's UUID and run the following in the confirmed project's SQL editor, replacing both placeholders:

```sql
insert into public.staff_profiles (id, full_name, role, active)
values ('OWNER-AUTH-USER-UUID', 'OWNER-NAME', 'admin', true);
```

Create other staff Auth accounts the same way, then add `staff_profiles` rows with role `staff`. Prefer handing over a password-reset flow rather than sharing permanent passwords. The profile page allows admins to change other staff members' roles and active status. It prevents self-demotion or self-deactivation. No public registration route exists.

## Netlify environment

The committed `netlify.toml` sets Node 24, build `npm run build`, publish `.next`, and the scheduled function. Netlify automatically applies its Next.js adapter; do not export static HTML or deploy the repository root. Keep `package-lock.json` committed. Set variables through Netlify CLI/API in the Production context, with the Free plan's default all-scopes setting (scope restriction requires Pro). Never put secrets in `netlify.toml`. Do not connect untrusted previews to the real customer database.

| Variable                               | Source / purpose                                                     |
| -------------------------------------- | -------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Confirmed project URL above                                          |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable API key                                         |
| `NEXT_PUBLIC_APP_URL`                  | Exact HTTPS origin, no trailing path                                 |
| `SUPABASE_SERVICE_ROLE_KEY`            | Server-only key for queue and durable auth rate limiting             |
| `RESEND_API_KEY`                       | Restricted sending key for verified domain                           |
| `RESEND_FROM_EMAIL`                    | Verified sender, e.g. `Gurkha Automotive <service@YOUR-DOMAIN>`      |
| `CRON_SECRET`                          | Random 32+ character secret shared only with scheduler               |
| `UNSUBSCRIBE_SECRET`                   | Separate random 32+ character signing secret; retain across releases |
| `EMAIL_DELIVERY_ENABLED`               | `false` until approved test/release                                  |
| `EMAIL_TEST_MODE`                      | `true` until approved customer delivery                              |
| `EMAIL_TEST_RECIPIENT`                 | Explicitly authorised test address                                   |
| `BUSINESS_ADDRESS`                     | `23 Whitehill Avenue, Sunshine North, Victoria`                      |

Changing an unsubscribe secret invalidates old opt-out links. Store a recovery copy securely. Do not reuse the scheduler secret for this purpose. Local secrets are generated in ignored `.env.local` and are not automatically copied to Netlify.

## Resend and controlled test

Verify a sending domain in Resend and publish its required DNS records. Create a [sending-access API key](https://resend.com/changelog/new-api-key-permissions), restricted to the sender domain where supported. Configure Auth SMTP separately; the app's Resend integration is for service reminders.

After owner approval, create a synthetic consenting customer with an explicitly authorised test email, a synthetic vehicle, and a historical completed service whose reminder is due. Set `EMAIL_TEST_MODE=true`, the test recipient, and then `EMAIL_DELIVERY_ENABLED=true`. Invoke the protected endpoint with `POST /api/cron/reminders` and `Authorization: Bearer <CRON_SECRET>` using a secure local client. Verify both the inbox and Resend dashboard. Never include customer notes in mail. Turn delivery off after the test until release approval.

Test mode redirects all mail to the test recipient and labels subjects `[TEST]`; it still marks the synthetic reminder sent. Do not run test mode against real customer reminders or reuse test reminders as live reminders.

## Netlify reminder scheduler

`netlify/functions/service-reminders.mjs` runs on `*/15 * * * *` from `netlify.toml`. Netlify schedules run only on published production deploys. After the lifecycle release, the function calls the protected endpoint during business hours even while `EMAIL_DELIVERY_ENABLED=false`, recording a disabled heartbeat without claiming or sending any reminders. When separately approved and enabled, it calls the exact production `NEXT_PUBLIC_APP_URL` over HTTPS with the server-only `CRON_SECRET` during 09:00?16:59 Australia/Melbourne, including daylight saving changes.

The trigger has a 25-second HTTP timeout to fit Netlify's 30-second scheduled-function limit, rejects redirects, and never retries an ambiguous call itself. Database leases, frozen payloads, stable provider keys, a maximum of five attempts, and the conservative 23-hour provider-idempotency cutoff own recovery. Each endpoint call claims at most ten reminders. Monitor scheduled-function logs and the Failed reminders list. The schedule is a queue poll: the due date itself is calculated atomically as six calendar months when a service completes.

The old `scheduler/` Cloudflare Worker is retained only as an alternative. Do not deploy or enable it alongside Netlify. No Cloudflare subscription is needed. Before enabling delivery, run a controlled synthetic test with an explicitly authorised recipient and verify delivery, queue status, and duplicate prevention. Keep production delivery disabled until the owner approves activation.

A consent withdrawal or newer service occurring after the last eligibility check but after provider acceptance cannot recall an email already handed to Resend. This is an unavoidable external-delivery boundary; review timing incidents rather than resending.

## Release checks

- Confirm original logo/job-card reference and PDF comparison; address is confirmed Whitehill.
- Provision admin; test successful and unsuccessful login, reset email and logout on the final domain.
- Register synthetic customer/vehicle; save pending and in-progress jobs; complete a visit; verify history and reminder.
- Test duplicate customer warning, duplicate vehicle rejection, archive, consent withdrawal and administrator correction.
- Test unauthorised user and unauthenticated PDF/API access on the deployed app.
- Verify PDF preview, downloaded file, long notes and physical A4 printing.
- Authorise and verify one test email; verify queue status and retry behaviour.
- Configure encrypted off-site backups and perform an isolated restore drill.
- Check Netlify and Supabase security settings, log access and budget notifications.
- Approve Git push/deployment, then approve real delivery separately.

Install on supported browsers using the address-bar install action or browser menu. There is no offline customer-data cache; database operations require connectivity.

## Verification and troubleshooting

Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`. For deployed browser checks set `PLAYWRIGHT_BASE_URL` to the verified production origin; this disables the local test web server. Enable `RUN_LIVE_TESTS=true` only for owner-authorised synthetic workflow tests. These retain synthetic history, archive test customers/vehicles, withdraw consent, deactivate the test staff membership, and ban generated test accounts without deleting hosted data.

Environment changes require a fresh production build. Confirm the deployed login, private-route redirects, unauthenticated API rejection, and disabled reminder endpoint before attempting operational workflows. Auth Site URL/redirect settings require Supabase management access; the scoped database MCP does not provide that API. See `PROJECT_PROGRESS.md` for actual results and remaining blockers.

## Lifecycle and scheduler release prerequisite ? 4 December 2026

Apply `supabase/migrations/20261203090000_record_lifecycle.sql` to the confirmed management project before deploying this code. It adds archive columns, audited admin lifecycle RPCs, scheduler telemetry, and the missing service-role execute grant for the generated phone normalisation column. It revokes direct authenticated archive-column updates; the existing production archive button requires the new code after migration. Coordinate migration and the single approved production deployment in one release window.

Do not publish this release before the migration is verified: list queries use the new archive columns and the worker fails closed if telemetry is unavailable. The owner applied the migration on 4 December 2026. Remote history, archive columns, lifecycle grants, telemetry RLS and the helper grant were verified afterward; TypeScript schema definitions were regenerated from that project.

Production `EMAIL_TEST_RECIPIENT` has been configured and requires redeployment to reach the published function. Keep `EMAIL_DELIVERY_ENABLED=false` and `EMAIL_TEST_MODE=true` until approval. Before live activation, inspect all Pending, Failed and Processing records, including archived records; reconcile any attempted/uncertain sends. Synthetic test delivery uses the isolated local process, not production activation. Never use test mode to consume real queued reminders.

After deployment, verify the disabled worker endpoint, then observe a fresh heartbeat from an actual Netlify scheduled invocation during Melbourne business hours and compare its function log. An endpoint heartbeat alone may come from a manual check and does not prove cron execution. Request separate approval to set live delivery and disable test mode. The existing Cloudflare alternative must stay off.
