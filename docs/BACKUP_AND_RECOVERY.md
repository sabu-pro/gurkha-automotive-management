# Backup and recovery

Owner: workshop administrator. This procedure needs external storage, database connection credentials, monitoring and an isolated restore destination. These are not yet configured or tested against the hosted project.

[Supabase recommends off-site exports for Free projects](https://supabase.com/docs/guides/platform/backups). [Free projects can pause after low activity](https://supabase.com/docs/guides/platform/free-project-pausing); reminders and login cannot operate while paused. Monitor provider notices and consider an appropriate paid plan for business continuity. Do not create artificial keep-alive traffic.

## Scheduled independent backup

Use a trusted scheduled runner independent of the garage laptop. Store connection credentials in its secret manager, not a command checked into Git. Connect to the confirmed project using the documented direct/session-pooler connection appropriate for the runner and the matching PostgreSQL client version. Use a restricted backup account with required read access. Require TLS.

Daily: export database schema, roles and data using the [Supabase backup/restore guidance](https://supabase.com/docs/guides/platform/backups) or matching-version `pg_dump` custom format. Include public application data, audit records, sequences, functions, RLS policies and required Auth user identities. Supabase-managed schemas require special restore handling; a public-only export is not a full identity backup.

Encrypt before upload with an established tool such as age using the organisation's public recipient key. Keep the private decrypt key offline and separately recoverable by the owner. Store in access-restricted, encrypted off-site object storage with object versioning. Do not put backups in this repository or in public storage.

Suggested retention: 14 daily, 8 weekly and 12 monthly backups, subject to the owner's documented retention requirements. Limit access to the owner and designated recovery administrator. Track success timestamp, byte size, checksum and verification result without logging personal data. Alert the owner on failed jobs or any backup older than 26 hours. Back up environment configuration separately through a secret manager; never include private keys in database exports.

## Restore drill (required before production sign-off)

1. Obtain a separate authorised test project/environment; never restore over the live database to test recovery.
2. Disable scheduler and email delivery in the restore environment before loading any data. Restrict access.
3. Verify backup checksum; decrypt in a private temporary location.
4. Restore roles/schema/identities/data in the order required by Supabase's current restore documentation. Never overwrite managed Auth internals blindly. Map or restore Auth UUIDs before staff profiles and audit actor references.
5. Verify row counts, foreign keys, sequence state, active staff rules and RLS. Check a historical job snapshot, PDF, consent state and reminder status. Mark no reminders pending merely because the environment changed; do not resend restored Sent records.
6. Run negative access tests for anon, non-staff and inactive accounts, and a permitted staff read.
7. Record recovery point, elapsed restore time, test results and approver. Keep encrypted evidence without customer content in Git.
8. Securely remove local decrypted copies according to the workstation policy; retire the isolated restore environment only with approval.

Target recovery point: last verified daily backup (up to 24 hours lost changes). Recovery time is unmeasured until a real drill succeeds. The local PGlite tests validate schema/workflows, not restoration of a hosted Supabase backup. Do not describe hosted recovery as tested until this drill is complete.
