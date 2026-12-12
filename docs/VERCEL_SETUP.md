# Vercel backend connection steps

Owner selected Vercel on 2026-12-12. This is a native Next.js deployment: Vercel runs the App Router pages and Route Handlers, while the existing Supabase project provides PostgreSQL/Auth/Storage. There is no separate backend service, Express app, DATABASE_URL requirement, or new database to provision. Default .vercel.app HTTPS domain is sufficient. No billing or paid upgrade is authorized. The previously documented Hobby personal/non-commercial eligibility issue is not resolved by these technical steps; see [Vercel terms](https://vercel.com/legal/terms). No agent deployment is claimed.

1. Skip the optional Supabase Add integration on the import screen. Reuse the existing database and migrations; creating another integration/project is unnecessary.
2. Correct the source branch: current complete work is feature/public-content-cms, not the main branch shown in the owner's screenshot. In Project Settings → Environments → Production → Branch Tracking, select feature/public-content-cms and save. [Vercel Git docs](https://vercel.com/docs/git). No merge, force push or history rewrite is needed.
3. Framework: Next.js; root directory: repository root; Node: 24.x; install: npm ci; build: npm run build; output: framework default. Do not select static export, public, .open-next or a Wrangler/OpenNext build command. Node 24 matches package engines and is [supported by Vercel](https://vercel.com/changelog/node-js-24-lts-is-now-generally-available-for-builds-and-functions).
4. Set APPOINTMENTS_ENABLED=false and EMAIL_ENABLED=false for the initial hosted configuration. If no assigned domain exists yet, a credential-free placeholder build can obtain the generated project URL; configured Supabase startup requires a valid NEXT_PUBLIC_SITE_URL, so add its complete configuration together. Use the stable project domain shown under Settings → Domains rather than an ephemeral deployment hash URL.
5. Project Settings → Environment Variables: copy the existing public Supabase URL and publishable key privately from local configuration, and set NEXT_PUBLIC_SITE_URL to the exact stable https://...vercel.app origin. Choose Production; configure Preview separately if used, with that preview's matching origin. Local .env.local is ignored by Git and is not automatically uploaded to Vercel. Save and redeploy from the correct branch. [Environment docs](https://vercel.com/docs/environment-variables/managing-environment-variables).

```dotenv
NEXT_PUBLIC_SUPABASE_URL=your_existing_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_existing_publishable_key
NEXT_PUBLIC_SITE_URL=https://your_assigned_project.vercel.app
APPOINTMENTS_ENABLED=false
EMAIL_ENABLED=false
```

These three public settings plus disabled flags connect public content and staff login/CMS; service-role and email secrets are unnecessary until the guest integration is explicitly enabled. Never add NEXT_PUBLIC_ to privileged secrets. Do not put values in chat, screenshots, Git or reports.

6. Supabase Authentication → URL Configuration: set Site URL to the stable Vercel origin and allow the exact https://...vercel.app/admin/accept-invite redirect. Keep explicit localhost redirect only if local invite testing continues; avoid broad wildcard production redirects. [Supabase redirect docs](https://supabase.com/docs/guides/auth/redirect-urls). Existing invited staff accounts remain usable; no patient account creation or new staff provisioning is needed.
7. Do not rerun migrations: owner already applied foundation, CMS and scheduling/email migrations through 006. Disable the database booking gate before public rollout using trusted SQL Editor:

```sql
update private.scheduling_settings set enabled=false where singleton;
select enabled as database_booking_enabled from private.scheduling_settings;
```

Expected false. This deliberately stops local test booking against the same database too. Unpublish/deactivate the labelled synthetic clinic/service through the doctor CMS before a professional launch; preserve referenced synthetic history until approved cleanup. No data deletion is required.

8. For a later explicitly approved synthetic hosted booking test, add server-only SUPABASE_SERVICE_ROLE_KEY, BOOKING_ABUSE_SECRET (>=32 random characters), TURNSTILE_SECRET_KEY, BREVO_API_KEY and EMAIL_FROM, plus the public NEXT_PUBLIC_TURNSTILE_SITE_KEY. Use hosting environment-variable secret storage, not committed files. Keep flags false during setup. Create a separate Managed Turnstile widget for the exact assigned Vercel hostname (no scheme/path/port), no pre-clearance; save its matching public/server keys. No custom domain purchase is required.
9. Resolve Brevo network authorization before enabling OTP. The approved local IP does not authorize Vercel function egress; the project's inbound DNS IP is not the function's outbound address. Brevo currently blocks unknown outbound sources. Vercel's [static IP option](https://vercel.com/changelog/static-ips-are-now-available-for-more-secure-connectivity) is for Pro/Enterprise, not an assumed Hobby/free feature. Do not buy it, disable IP protection, allow broad unknown ranges or claim production delivery works. Email is mandatory for guest booking, so this remains a genuine activation blocker. Retain flags false until an eligible no-cost network/provider configuration and scoped hosted acceptance are established.
10. Smoke-check /, /api/v1/clinics, /api/v1/services, /admin/login and protected staff pages using the stable domain. Anonymous users must not access scheduling contacts or staff pages. /book should remain a disabled preview during this initial connection. Confirm no localhost links/origin errors and no secret-bearing error pages. Changing environment values requires a new deployment; it does not patch a previous deployment.

The initial connection is not real-patient authorization. Provider/privacy/location/retention, backup/restore, full hosted booking/concurrency/session and runtime acceptance remain documented release gates. Owner can share only the generated public project URL or safe build errors for review, never credentials. The agent did not perform these manual settings or claim a live URL.
