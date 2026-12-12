# First hosted database setup — SQL Editor

Project supplied by owner: https://bxjwtpocjikxebvmymkw.supabase.co (reference bxjwtpocjikxebvmymkw). Owner confirmed a new, empty database and the Free plan on 2026-12-11, and region ap-northeast-1 (Tokyo, Japan) on 2026-12-12. This is synthetic-development setup only, not approval for real patient data or commercial launch. No billing changes are authorized.

Browser automation is unavailable in this session, so the owner executes the SQL in the authenticated dashboard. The public URL identifies the project but does not grant SQL/admin access. No database password, service key or personal access token is required in chat.

Phase 4 update (2026-12-12): owner reports successful one-time scheduling migration 004 and expiry migration 005, followed by SCHEDULING_CHECKS_PASSED/database_booking_enabled=false. These are already applied; do not rerun them. Seven anonymous hosted scheduling permission probes also passed without record creation. Initial-install instructions below remain historical setup guidance, not a request to repeat migrations.

## Apply the schema once

1. Open this project's dashboard and choose **SQL Editor → New query**. Use the trusted default postgres SQL Editor role. Confirm the project reference matches bxjwtpocjikxebvmymkw.
2. Open `supabase/migrations/202612110001_content.sql` from the repository, copy its entire contents into a new query and click **Run**. Confirm success. This creates staff/content tables, constraints and private-by-default RLS.
3. In a separate new query, run all of `supabase/migrations/202612110002_scheduling.sql`. Confirm success. This creates availability, appointment/contact/audit tables and cross-clinic overlap/idempotency constraints.
4. In a separate new query, run all of `supabase/migrations/202612110003_access.sql`. Confirm success. This grants published public-content reads and role-restricted staff reads/content management.
5. Run `supabase/migrations/202612120001_staff_provisioning.sql` to grant the trusted service role staff-profile SELECT/INSERT privileges. BYPASSRLS alone does not grant PostgreSQL table privileges. This incremental migration is also the fix for existing installations whose invitations fail at staff-profile insertion.
6. In another new query run `supabase/verify.sql`. The final result should be `SCHEMA_CHECKS_PASSED` with expected_application_tables=15. It now checks trusted provisioning grants too. It reads schema/permission metadata only; no contact/user rows or credentials are returned. RLS behavior is separately covered by local synthetic PostgreSQL tests, not established solely by this metadata check.

These are first-install migrations, not scripts to repeatedly rerun. If any query fails, stop and record the filename/error before proceeding. Do not drop tables, disable RLS or edit migrations to bypass a failure. Each migration is transactional; already successful earlier files remain applied and private-by-default. Do not run supabase/seed.sql on the hosted project and do not enter real appointments or staff details as test fixtures.

SQL Editor execution does not automatically register migrations in the Supabase CLI migration ledger. Record the exact successfully applied filenames. Before a later CLI `db push`, verify the hosted schema and reconcile history using the official migration-repair workflow; do not blindly rerun these migrations against existing tables. No history repair has been performed in this session.

## Auth settings after schema verification

In the project's Authentication settings, disable public new-user signup, anonymous sign-ins and unused providers. Set the Site URL to the exact local development origin used by the app, normally http://localhost:3000. Use that same origin in NEXT_PUBLIC_SITE_URL and in the browser; do not mix localhost and 127.0.0.1 during cookie/Origin checks. Production HTTPS/site settings remain a separate future setup.

Do not expose the private schema in Data API settings. Keep RLS enabled on every application table. Record the selected database region from project settings; changing region requires migrating to another project. No project deletion/recreation is authorized by this guide.

## Connect the local app afterward

Copy .env.example to ignored .env.local only if that file does not already exist. Enter the following locally, never in chat or a committed file:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://bxjwtpocjikxebvmymkw.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<copy the project's publishable key locally>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
EMAIL_ENABLED=false
```

Auth runtime does not need the service-role or Turnstile secrets. The trusted `npm run staff:invite` operator command additionally needs the service-role key in the local file; it is not a browser credential. Follow AUTH.md for invitations and acceptance checks. Do not send any secret to the agent in chat. Keep optional Resend/Turnstile configuration unused until their corresponding features are implemented.

Generate full SDK database types after the hosted schema is verified. Then test login, role restrictions, disabled signup, invitation expiry/single-use, refresh, logout and deactivation with approved synthetic accounts. None of those hosted results is assumed from applying SQL alone.

## Cost and privacy record

Rechecked 2026-12-11: [Supabase Free pricing](https://supabase.com/pricing) lists $0/month, 500 MB database, 1 GB file storage and two active projects; low-activity projects can pause after one week. Stay on Free; do not enable upgrades or paid add-ons. Owner confirms this account is Free; its dashboard/billing state has not been independently observed by the agent.

[Available regions](https://supabase.com/docs/guides/platform/regions) documents that region cannot be changed in place. Region, provider commercial-use eligibility, retention, international data handling and privacy obligations still need confirmation before real patient/commercial operation. The owner's existing development project can be prepared without inserting patient data; do not treat signup or the Free label as clinical-data approval. Existing provider-terms/privacy blockers in DEPLOYMENT.md remain in force.

Hosted execution status: on 2026-12-11 the owner supplied a Supabase SQL Editor screenshot showing the expected SCHEMA_CHECKS_PASSED result and expected_application_tables=15. On 2026-12-12, read-only SDK diagnostics verified working admin Auth credentials but confirmed PostgreSQL staff_profiles access denied (403 / permission denied for table). The added provisioning-grants migration awaits owner SQL Editor execution; rerun the updated verify.sql after this incremental fix. Do not rerun successful first-install migrations. No invitation was retried by the agent.
