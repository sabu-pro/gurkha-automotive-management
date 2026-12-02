# Vercel and provider setup

## Release boundary

The GitHub repository is already linked to Vercel. A push can deploy immediately, so obtain owner approval before pushing. Do not enable real customer delivery until an authorised test has succeeded and the release checklist is complete.

Use a commercially permitted Vercel plan. [Vercel's Hobby documentation](https://vercel.com/docs/plans/hobby) restricts Hobby to personal, non-commercial use; use Pro or another permitted commercial arrangement. No plan has been purchased by this implementation.

## Supabase

1. Open only project `pvpvgbxtgbowwjenuwmn`. Its URL is `https://pvpvgbxtgbowwjenuwmn.supabase.co`.
2. The initial and hardening migrations were applied during development. Before applying anything else, inspect existing schema and migration history. Never reset this project. Keep all future changes as additive migration files.
3. Project Settings → API Keys: obtain the publishable key and server-only service-role/secret key. Put the publishable key in `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; put the server key in `SUPABASE_SERVICE_ROLE_KEY`. The latter variable accepts the appropriate secret key as well as the legacy service-role key. Never prefix it with `NEXT_PUBLIC_`.
4. Authentication → Sign In / Providers: enable email/password and disable public sign-up. Set a strong password policy and provider-side rate limits. Configure production SMTP for password-reset delivery; the default development sender is not a production email service.
5. Authentication → URL Configuration: set Site URL to the exact Vercel/custom origin. Add `https://YOUR-APP/auth/callback` and the local development callback as redirect URLs. Avoid broad production wildcard redirects.
6. Set suitable session lifetime/idle policy using features available on your plan. Inactive staff are denied even while their Auth session remains valid.

## Provision the first administrator

The owner-requested administrator has already been provisioned in the confirmed development project. Do not create a duplicate. No password was printed or stored; configure Auth callbacks/SMTP, then use Forgot your password to choose the owner's private password. The following procedure is for a fresh environment or future authorised accounts.

Create the owner in Supabase Authentication → Users with a private, strong password. Do not create a default account or commit credentials. Copy that user's UUID and run the following in the confirmed project's SQL editor, replacing both placeholders:

```sql
insert into public.staff_profiles (id, full_name, role, active)
values ('OWNER-AUTH-USER-UUID', 'OWNER-NAME', 'admin', true);
```

Create other staff Auth accounts the same way, then add `staff_profiles` rows with role `staff`. Prefer handing over a password-reset flow rather than sharing permanent passwords. The profile page allows admins to change other staff members' roles and active status. It prevents self-demotion or self-deactivation. No public registration route exists.

## Vercel environment

Select Next.js, root directory `/`, Node 24.x, build `npm run build`, install `npm ci`. Set each variable from `.env.example` in Vercel's Production environment, and separately for any authorised preview environment. Do not connect untrusted previews to the real customer database.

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

Changing an unsubscribe secret invalidates old opt-out links. Store a recovery copy securely. Do not reuse the scheduler secret for this purpose. Local secrets are generated in ignored `.env.local` and are not automatically copied to Vercel.

## Resend and controlled test

Verify a sending domain in Resend and publish its required DNS records. Create a [sending-access API key](https://resend.com/changelog/new-api-key-permissions), restricted to the sender domain where supported. Configure Auth SMTP separately; the app's Resend integration is for service reminders.

After owner approval, create a synthetic consenting customer with an explicitly authorised test email, a synthetic vehicle, and a historical completed service whose reminder is due. Set `EMAIL_TEST_MODE=true`, the test recipient, and then `EMAIL_DELIVERY_ENABLED=true`. Invoke the protected endpoint with `POST /api/cron/reminders` and `Authorization: Bearer <CRON_SECRET>` using a secure local client. Verify both the inbox and Resend dashboard. Never include customer notes in mail. Turn delivery off after the test until release approval.

Test mode redirects all mail to the test recipient and labels subjects `[TEST]`; it still marks the synthetic reminder sent. Do not run test mode against real customer reminders or reuse test reminders as live reminders.

## Cloudflare scheduler

Set `APP_URL` in `scheduler/wrangler.toml` to the approved HTTPS origin. From that directory, install/use Wrangler and run `npx wrangler secret put CRON_SECRET`, supplying the same secret as Vercel. Deploy only after approval with `npx wrangler deploy`.

The cron fires every 15 minutes, but calls the application only from 09:00 to 16:59 Australia/Melbourne. This accommodates DST and retries within Resend's [24-hour idempotency window](https://resend.com/changelog/idempotency-keys). The app uses a conservative 23-hour retry cutoff, a stable key and frozen payload, a maximum of five attempts, and row leases. Each call handles at most ten reminders. Monitor failed Worker executions and the application's Failed reminders list daily. After ambiguous delivery exceeds the cutoff, reconcile with Resend; the UI deliberately refuses an unsafe resend.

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
- Check Vercel and Supabase security settings, log access and budget notifications.
- Approve Git push/deployment, then approve real delivery separately.

Install on supported browsers using the address-bar install action or browser menu. There is no offline customer-data cache; database operations require connectivity.
