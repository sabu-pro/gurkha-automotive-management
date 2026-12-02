# Security design and verification boundaries

## Enforced controls

- Auth sessions are verified server-side; every protected operation checks active staff membership. RLS denies non-staff data access. Anonymous users have no table privileges. Service clients are in `server-only` modules.
- Customer/vehicle writes use scoped column grants and database constraints. No operational delete privilege. Staff cannot insert or mutate staff memberships directly.
- Job mutations use a transaction RPC with staff checks, row locks, version checks, immutable snapshots and completion restrictions. Admin corrections require a reason and are audited.
- Reminder writes use restricted RPCs. Worker functions are service-role-only. Provider credentials are never exposed to client code. Claiming uses `FOR UPDATE SKIP LOCKED`; payload/key are stable across retries and mode changes are blocked.
- Cookie refresh uses Supabase SSR. Next.js Server Actions supply origin checks for form mutations. State-changing public unsubscribe requires POST and a customer-bound HMAC token. GET only previews confirmation, avoiding email-scanner opt-outs.
- Login/reset rate limits use a durable database counter keyed by HMAC of account/IP, plus Supabase's provider limits. Configuration errors fail closed.
- User content is escaped in HTML email; no technician notes are emailed. PDFs use saved snapshots and private/no-store responses. No public PDF bucket or third-party generation service.
- CSP, content type, framing, referrer and permissions headers are set. CSP currently permits inline scripts/styles required by this Next.js setup; production removes eval. A nonce-based strict CSP is a future hardening option, not claimed here.
- Secrets, backups, generated customer documents and build outputs are ignored by Git. No browser local-storage customer database or service-worker data cache exists.

## Supabase advisor notices

The extension-in-public warning was resolved by relocating pg_trgm to `extensions`. Three authenticated SECURITY DEFINER RPC notices remain intentionally reviewed: `save_job`, `manage_reminder` and `set_staff_access`. These functions must execute atomic restricted operations without granting direct table writes. Each uses an empty search path, fully qualified tables, and an explicit active staff/admin check. Negative-role integration tests exercise these guards. See [Supabase's explanation](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable).

## Known release limitations

Live login, rejected invalid/non-staff login, operational record creation/editing, service completion, snapshot preservation, search, private PDF download, reminder creation and logout have passed against the confirmed hosted project using synthetic fixtures. Resend accepted one authorised synthetic reminder and a repeated queue run sent zero duplicates; inbox receipt awaits owner confirmation because the sending-only key cannot retrieve delivery events. Password-reset email delivery, scheduler deployment, physical printing and hosted backup restoration still require configuration and live acceptance. The original PDF artwork is missing. Initial selection lists are limited to 1,000 records; the customer lookup searches the full database and loads matching customers and their vehicles. Global search also runs database-side with limited results.

The provider can accept an email just before a concurrent consent withdrawal or superseding service. No system can recall that accepted email through a database transaction. The implementation rechecks immediately before delivery and avoids unsafe retries after the provider's idempotency window. Failed/uncertain records require operational review.

See PROJECT_PROGRESS.md for actual checks performed and their results.
