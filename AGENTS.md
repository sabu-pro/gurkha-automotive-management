# Gurkha Automotive development rules

- Work only in this repository. Remote: sabu-pro/gurkha-automotive-management.
- Supabase project: pvpvgbxtgbowwjenuwmn, explicitly confirmed by owner; supersedes older project references in the original prompt. Never inspect or modify other projects or the public booking website.
- Next.js App Router, strict TypeScript, Supabase SSR/Auth/Postgres/RLS, Resend, npm lockfile. No ORM.
- Six primary modules only: Dashboard, Customers, Vehicles, New Job Card, Service History, Email Reminders.
- Authorise every server operation and enforce active staff membership in RLS. Service keys are server-only. Never weaken access controls to pass tests.
- Preserve historical snapshots and completed records. Corrections require admin, reason, and audit. No routine hard deletion.
- Complete services and create/supersede reminders atomically. Use calendar months, Melbourne dates, consent checks, locking and bounded idempotent retries. Never retry ambiguous delivery after the provider idempotency window.
- No secrets, real customer data, backups, or confidential PDFs in Git. Use synthetic test data.
- Do not push, deploy production, send real email, buy services, or perform destructive remote database changes without explicit approval. Local reversible work and local commits are authorised.
- Use original branding assets only; text identity is temporary until supplied. Exact PDF reference has not yet been supplied.
- Keep PROJECT_PROGRESS.md honest. Record actual test results and external blockers. Run lint, typecheck, tests, and production build before handover.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
