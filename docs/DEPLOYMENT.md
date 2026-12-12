# Deployment and operating constraints

Owner reports a new empty Supabase Free project at bxjwtpocjikxebvmymkw.supabase.co; region is not recorded, and no agent SQL execution or credential configuration has occurred. No application hosting, billing activation or deployment was performed. Deployment is Phase 7 and requires owner authorization. Phase 2 staff-auth implementation is complete locally, with live provider acceptance pending; see [AUTH.md](AUTH.md). Follow [SUPABASE_SETUP.md](SUPABASE_SETUP.md) for the owner-selected SQL Editor setup. Target recurring cost: PKR 0. Use workers.dev HTTPS and Supabase's default project URL. No custom domain, paid APIs, R2 bucket, KV, queues or paid fallback.

## Compatibility review — 2026-12-11

- [OpenNext supported versions](https://opennext.js.org/cloudflare): Next.js 16 supported. npm reported adapter 1.20.20 peer range `>=15.5.29 <16 || >=16.4.5`, Wrangler `^4.148.0`. Select Next.js 16.5.1 with React 19.3.1; exact resolved versions recorded in package-lock.json.
- Use Next's Node runtime through `nodejs_compat`, not Next Edge runtime. [Manual setup](https://opennext.js.org/cloudflare/get-started). No incremental cache binding is configured. Do not depend on persisted ISR or add R2 (which may require billing). Future live reads should explicitly avoid shared caching of private data.
- OpenNext documents a 3 MiB compressed Free Worker limit, whereas [Cloudflare's current limits](https://developers.cloudflare.com/workers/platform/limits/) report 64 MiB. Retain a conservative 3 MiB budget pending provider reconciliation. A dry run is not deployment. Actual Workers CPU, bundle size and runtime smoke validation remain acceptance gates.
- [Workers Free pricing](https://developers.cloudflare.com/workers/platform/pricing/): 100,000 requests/day, 10 ms CPU/request. Quota exhaustion can fail requests. Static assets have separate allowances. No availability guarantee is assumed.
- [Supabase Free pricing](https://supabase.com/pricing): two active projects, 500 MB database/project, 1 GB storage, 5 GB uncached plus 5 GB cached egress, 50,000 MAU. No included automatic backups. [Low-activity projects may pause after seven days](https://supabase.com/docs/guides/platform/free-project-pausing). Owner must monitor and restore via dashboard; do not generate artificial traffic to evade pausing.
- [Turnstile Free](https://developers.cloudflare.com/turnstile/plans/) is the intended abuse challenge. Server verification and bounded persistent abuse controls remain Phase 4–5 work.
- Resend is disabled and no SDK/account is configured. Reverify its free allowance and sender-domain terms only if an existing verified sender becomes available. On-screen confirmation and dashboard notifications remain the required email-independent path.
- GitHub Actions runs on pull requests/manual dispatch, no deployment or schedules. Verify account quota before enabling in a private repository. Public standard runners are ordinarily free; no paid runners are selected. [Billing reference](https://docs.github.com/en/billing/concepts/product-billing/github-actions).

## Terms and privacy gates

Reviewed [Supabase terms](https://supabase.com/terms) and pricing; the reviewed text does not establish a Free-specific commercial-use assurance. [Cloudflare terms](https://www.cloudflare.com/terms/) and Workers plan must be rechecked with the actual account before provisioning. Commercial-use eligibility remains an explicit provisioning blocker until owner/provider confirmation; do not infer permission from a pricing label. No commercial service has been provisioned.

Do not use real appointment data until owner confirms applicable privacy obligations, provider agreements, selected Supabase region, international transfers, retention/deletion periods and authorized staff. Free tiers are not presumed suitable for clinical records. No diagnoses, symptoms, medical documents or histories may be collected.

Requested appointments never expire automatically in this foundation. Before booking launch, owner must approve an expiry period and staff procedure; implement transactional cancellation with events. Until then launch is blocked, rather than silently freeing capacity. Retention for appointments/inquiries/audit logs and idempotency hashes also needs approval.

## Manual configuration after approval

1. Confirm terms, region/privacy/retention, free accounts and quotas; do not activate billing.
2. Create Supabase Free project in approved region. Disable public Auth signup, anonymous sign-ins and unused providers; follow AUTH.md for trusted operator invitations, current staff roles and deactivation. No SMTP/email service is needed for operator-generated invite links. Do not expose private schema through PostgREST.
3. Apply ordered migrations using trusted operator tooling to a disposable staging database first. Never run synthetic seed on production. Generate database TypeScript types against the migrated Supabase instance before feature data access is added.
4. Configure secrets outside chat and Git: `.env.local` locally; hosting secret management in production. Staff runtime requires Supabase URL/publishable key and exact site origin, with HTTPS outside localhost. The service key is needed only by trusted operator/privileged integrations; Turnstile/Resend are not login dependencies. Public build variables need to be available during build. Never place service-role or Turnstile secrets under NEXT_PUBLIC. `.dev.vars` is ignored for local Worker preview. No real credentials are created or printed.
5. Obtain Turnstile keys for approved hostnames when guest forms are implemented. Keep EMAIL_ENABLED=false without an existing verified sender/domain. Keep logs and analytics free of contacts, tokens and messages.
6. Run all checks plus `npm run build:worker` and `npm run check:worker-size`. The latter enforces the conservative 3 MiB budget and fails if size cannot be parsed. Baseline dry run measured 875.79 KiB gzip; local Worker preview returned HTTP 200 with the placeholder. Confirm size again as features are added; production CPU and quota behavior remain unverified. OpenNext recommends Linux/WSL for Windows build issues; CI uses Linux. Preview (`npm run preview:worker`) is local, deployment needs separate explicit authorization.
7. Upload/media policies are Phase 3: public professional assets only, MIME/size limits and doctor-only writes. No bucket is provisioned in this foundation.

## Phase 2 Worker checks and release gate

Update 2026-12-12: local Next dev plus hosted Supabase passed 22 live role/session checks with disposable synthetic accounts, all cleaned up. The owner also confirms the real doctor's invitation/password login lifecycle. See AUTH.md for the manual command and exact evidence boundary. This does not replace authenticated refresh checks in the generated/deployed Worker; its experimental adapter warning remains a release gate.

The Phase 2 generated bundle is 1305.41 KiB gzip, within the conservative 3072 KiB limit. Local Wrangler preview with synthetic public config returned public/login 200, anonymous /admin redirect to /admin/login, session API 401, cross-origin login 403 and invalid login body 400. Preview was stopped after verification; no resources were provisioned. These checks did not contact a live Auth project.

The adapter emits an experimental Node Proxy/middleware warning. Keep this as an explicit release risk: repeat session refresh, cookie persistence/cache headers, logout, role revocation and both role checks in the real Worker preview/staging environment with approved synthetic staff accounts. Do not claim deployment acceptance from local unauthenticated checks alone. Public signup-disabled behavior, Auth rate limits, actual invitation expiry/single use, Windows invitation-file ACLs and provider recovery procedures remain hosted/operator acceptance items. No architecture substitution or paid fallback is authorized.

## Backup and recovery before live use

A trusted owner must take manual `pg_dump` exports using credentials outside logs/history, encrypt before durable storage and restrict access. Never store exports in Git or public Storage; backups/ is ignored. Agree frequency and retention before launch. Test restoration into an isolated database: apply/verify schema, constraints, RLS and row counts using synthetic fixtures first, then confirm controlled deletion of test exports. No restore has been performed and no automated free-tier backup is assumed. Following a pause or quota failure, restore service via provider dashboard, verify migrations and smoke checks, and show a safe unavailable response rather than accept unpersisted requests.
