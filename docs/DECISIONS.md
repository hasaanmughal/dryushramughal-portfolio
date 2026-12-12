# Decisions

## 2026-12-12 - Publish owner-cleared educational photo collection

Owner confirmed permission for public use, including patient consent where required, and removed identifying details for all 27 case-study photos. Publish only those approved copies in four ordered groups; leave descriptions empty. Use a source-managed typed collection and native dialog with explicit controls rather than a clinical database schema, public upload endpoint or new paid service. Public assets are openly retrievable. Retain private draft files/guards for future intake and obtain separate clearance for future images. No invented diagnosis/outcome, patient-record storage or blanket future publication permission.

## 2026-12-12 — Vercel Hobby request conflicts with production scope

Owner requested Vercel deployment and confirmed Hobby/free. Current Vercel Terms of Service section 4 limits Hobby to personal or non-commercial use; professional doctor service/appointment use is not presumed eligible. PKR 0 and no-paid-service authorization remain unchanged. Decision: document the cost/eligibility blocker and pause Vercel production provisioning, without buying Pro, misclassifying the site or silently switching hosts. Existing Cloudflare Workers/OpenNext configuration is retained pending owner direction. Native Next technical settings and correct feature branch are documented for an eligible future Vercel arrangement; Node24 support was verified. No hosting configuration, secrets, billing, merges, deployment or patient activation was performed. Public rollout must start with booking/email disabled and synthetic fixtures unpublished; privacy/provider/retention/runtime/backup acceptance remains separate. Source: https://vercel.com/legal/terms.

## 2026-12-12 — Searchable country codes and display timezone

Owner requested a timezone option plus searchable phone country codes. Added a display-only supported-IANA/UTC selector, retaining clinic-local visit-date semantics so conversion cannot silently change a doctor's working day or UTC booking instant. Converted labels include calendar date when zones differ; receipt uses the chosen display zone. Phone controls search English country names, two-letter country codes and dial codes, default Pakistan +92, and normalize national trunk prefixes without duplicating an entered international prefix. Country metadata/possible-length parsing comes from pinned MIT libphonenumber-js 1.13.18/min instead of an incomplete hand-maintained calling-code table. Browser input validation is convenience, not ownership verification or a substitute for server bounds. No paid dependency, geolocation/network lookup or new API/schema is introduced. Fresh production/Worker deployment acceptance remains separate from browser preview checks.

## 2026-12-12 — Mandatory guest OTP through Brevo

Context: owner has no domain, selected their Gmail sender, made email verification mandatory before guest booking, then explicitly chose Brevo. This overrides the original optional Resend/non-dependent email design; unrelated Phase 5 work remains deferred.

Decision: use Free Brevo transactional HTTPS API, with owner-verified sender/API key configured privately. Provider may rewrite Gmail From addresses; no domain purchase or permanent deliverability assumption. Use random six-digit codes with ten-minute expiry, five persistent attempts, cooldown/per-email/global budgets, HMAC-only database email/code metadata and one-use Turnstile hashes. Exchange a valid code for an opaque 256-bit memory-only proof; consume its digest atomically with booking, preserving conflicts and identical retries. Staff walk-ins are exempt. Fail closed when disabled/misconfigured/provider unavailable. Do not create patient accounts or subscribe recipients.

Consequences: guest contact email becomes mandatory; outages/limits stop new guest bookings. New incremental migration 006 preserves prior migrations and does not change gates. Owner must create/verify Brevo account/sender, save secrets and apply/verify migration before approved synthetic sends. No live emails, provisioning or hosted migration are implied by implementation. Provider privacy/log-retention and actual inbox delivery remain release blockers. Details and sources: BOOKING_EMAIL.md.

## 2026-12-12 — Owner-selected 24h expiry and genuine local concurrency acceptance

Context: owner asked to finish remaining Phase 4 work, chose 24h expiry and identified region ap-northeast-1. Browser host is unavailable; the restored SQL Editor cannot be captured. Official PostgreSQL 18 binaries were discovered locally.
Decision: incremental migration 005 preserves published migration 004, moves implementations into private functions and adds checked wrappers for on-access expiry. Cancel requested rows at age>=24h, preserve confirmed rows, append one system expiry event/audit, and keep contact retention separate. Process bounded batches under the same lock without paid jobs. Staff reads also invoke expiry. Generate the missing local HMAC secret directly into ignored .env.local, keeping application booking false and never printing it. Owner performs hosted SQL in the existing preferred SQL Editor workflow.
Consequences: new expiry boundary/idempotency/role tests pass. An isolated localhost-only PostgreSQL 18.1 cluster with separate psql connections passed nine transaction-race/DST checks, then stopped and removed its own generated data. Existing PostgreSQL installations/servers were untouched. Initial Windows inherited-pipe/service-environment issues in the manual harness were corrected and owned test artifacts cleaned before the successful run. This is not hosted Auth/PostgREST/Turnstile/Worker proof. Tokyo location is recorded, but patient-use/privacy/retention approval and real Turnstile keys remain outstanding; no billing, booking activation or deployment.

## 2026-12-12 — Publish accumulated work before hosted migration

Context: owner explicitly requested committing the completed work before running the Phase 4 migration/verifier, lifting the earlier Git hold.
Decision: review the dirty tree, exclude credentials/generated artifacts, commit frontend and scheduling in separate meaningful Conventional Commits, and use the existing feature/public-content-cms branch under standing push authorization. Preserve history without merging, squashing, rewriting or changing remotes. Run current lint/typecheck/format and the local test suite; reuse the recorded production/Worker/browser validation because no runtime code changed for this publication task.
Consequences: Git publication does not apply hosted SQL, activate either booking switch, deploy the app or approve patient use. Historical uncommitted-work reports below are superseded by the publication handoff in PROJECT_STATUS.

## 2026-12-12 — Transactional Phase 4 with explicit activation gates

Context: owner authorized Phase 4 after the frontend workstream. Supabase SQL setup is owner-executed; region/retention/clinical-data suitability and stale-request policy are unresolved.
Decision: PostgreSQL generates slots and validates every booking/reschedule in one transaction. Use one advisory transaction lock for the low-traffic single doctor, retaining the global exclusion as the final overlap guarantee. Store canonical idempotency hashes and original minimal receipts; append events atomically. Staff use current JWT roles, not privileged web clients. Guest writes use narrowly executable service-role RPCs only after server validation and Turnstile. A persistent five-verified-attempt/15-minute global cap avoids spoofed IP headers and extra infrastructure. Hash-only challenge reuse protection closes Turnstile convergence gaps.
Consequences: both application and private database switches default false; schema installation never activates booking. Staff can configure availability before booking activation; operational reads remain protected. Requested capacity has no automatic expiry until the owner chooses a policy; staff manually reject/cancel with events. Bookings preserve a timezone snapshot so unpublished historical clinics still render accurately. No new service, subscription, email dependency, paid tier or clinical-data field. Embedded competing calls are not claimed as independent-connection concurrency acceptance. Prior frontend/Git deferral is preserved; this work does not authorize sweeping earlier dirty files into commits or deployment.

## 2026-12-12 — Supporting pages and honest publishing overview

Context: owner requested additional screens matching the reference theme, specifically dashboard and case studies, while scheduling remains paused and Git publication deferred.
Decision: add useful public resource/clinic/research/review destinations and service/publication reading layouts. Keep case-study empty state separate from actual research because no case-study data model exists. Add a role-aware content dashboard and doctor-only saved-record previews using existing CMS APIs. Display bounded recent-entry counts (+ for more), not fabricated analytics or exact-total claims; raw publication flags do not imply full public eligibility. Validate detail IDs and preserve anonymous RLS/404 behavior.
Consequences: all additions fit Phase 3 content and the authorized frontend workstream. No patient cases, booking actions, new tables/mutations, dependencies or paid resources. Preview routes require independent page doctor checks and existing API checks. Focused unit/browser checks and production build run locally without hosted fixture mutations. Changes remain uncommitted/unpushed under the owner's latest Git instruction.

## 2026-12-12 — Owner-directed frontend with scheduling paused

Context: owner supplied 12 sequential visual references and Britti Sans/palette guide, authorized frontend work while away, requested minimal useful tests and explicitly deferred commits/pushes until tomorrow. Phase 4 is paused.
Decision: build responsive public and staff shells around the exact palette with accessible derived contrasts, connect published CMS data using existing anonymous repositories, retain current server auth/RLS/Origin checks, and validate client form conversions against shared Zod schemas. Use local original medical illustrations and a font fallback pending approved photos/licensed font assets. Do not buy/download an uncertain licensed font, invent doctor facts or fabricate ratings. Replace unimplemented reference forms with actual contact details and navigation. Map clinical case-study styling to published professional research rather than introduce clinical records.
Consequences: frontend files and handoff docs remain uncommitted by explicit owner instruction, overriding the usual session-commit requirement. No permission-dependent step, hosting/billing change, live mutation or future-phase backend is performed. Native FAQ, mobile navigation and carousels support keyboard/reduced-motion use. Public loading-boundary removal preserves real 404 statuses. Focused form/API/browser checks and a production build suffice; full Worker/runtime, accessibility/performance and legal/privacy acceptance remain later work.

## 2026-12-12 — Phase 3 shared CMS and public visibility

Context: owner authorized Phase 3, retained design control and requested independently meaningful commits. Eight resources need similar CRUD without eight duplicate stacks.
Decision: allowlisted schema-driven forms/handlers over a server-only typed repository; keep profile/clinic domain schemas separate. Require current active doctor JWT/RLS and exact Origin for every mutation. Use full PUT plus updated_at compare-and-swap; return conflicts rather than overwrite concurrent edits. Public reads always use anonymous no-store clients, enforcing eligibility in SQL and application filters. Keep text escaped rather than introduce rich HTML sanitization dependencies.
Alternatives: duplicated endpoint engines increase maintenance; service-role CMS bypasses policy defense; staff-session public reads can expose drafts. None is needed for this low-traffic application.
Consequences: minimal shared forms now cover all Phase 3 resources, without visual theme or later booking work. Search fields are stored but SEO rendering remains Phase 6. Profile deletion cascades to child credentials/experience and requires a clear UI warning. No production dependency, paid service or infrastructure expansion.

## 2026-12-12 — Audited content and public professional media

Context: CMS changes need safe audit metadata and images need explicit public/private boundaries. Owner confirmed both new SQL migrations ran successfully.
Decision: transactional content audit triggers and a schema readiness RPC; public capped professional-assets bucket with active-doctor object policies. Server validates size, MIME/signature and explicit public-use confirmation, then assigns random names with no overwrite. Protect the currently selected profile photo from ordinary deletion.
Consequences: images become publicly retrievable immediately, even on draft profiles. Do not upload private/patient assets. Basic signature checking does not decode images, strip metadata or provide malware scanning. Storage and audit writes span services: upload audit failure attempts rollback; deletion audit failure reports partial completion. Concurrent reference changes can leave a broken photo; this limitation is documented rather than claiming a distributed transaction. No private evidence or content payloads are stored in audits.

## 2026-12-12 — Repeatable types and isolated acceptance

Context: hosted PostgREST OpenAPI access returned 401, and no Supabase management credentials were requested. Local credentials and owner-applied migrations support synthetic functional acceptance. PowerShell empty environment assignments remove keys, allowing dotenv to reload live values; the local Next overlay also intercepted a browser click.
Decision: generate application types from actual local migrated PostgreSQL catalogs, cross-check eight hosted column selections with zero-row anonymous queries, and document that this is not full hosted introspection. Add explicit opt-in hosted checks with tracked disposable fixtures; keep them out of CI. Use an isolated Next build directory and a Node wrapper passing genuinely empty environment values for offline browser checks. Hide only the development portal inside the live browser test.
Consequences: 30 hosted API/Storage checks and live form create/edit/delete pass with cleanup; six offline browser checks and 85 local tests pass. No owner account/content is edited. Audit metadata remains by design. Relationships are not generated, and migration-ledger reconciliation, hosted drift review, deployed Worker sessions and privacy/region/retention remain release work. No architecture change or paid tooling.

## 2026-12-11 — Scope and source control

Context: local folder contained only owner-supplied AGENTS.md; remote inspection returned no refs.
Decision: retain the instruction file unchanged and initialize feature/foundation locally using existing Git identity. Do not configure or push a remote.
Alternative: clone into the existing folder; rejected because the folder already contains the authoritative instructions and the remote is empty.
Consequence: all history remains local pending explicit push authorization. Implement Phases 0–1 only; do not build authentication, CMS or booking workflows.

## 2026-12-11 — Compatibility and cost boundary

Context: OpenNext documents support for Next.js 16; registry peers require >=16.4.5 and Wrangler ^4.148.0. Provider documentation disagrees on Free Worker size.
Decision: pin Next.js 16.5.1, adapter 1.20.20 and all direct versions with a lockfile. Use Node 24, Webpack builds, nodejs_compat, no R2/cache bindings, and enforce a conservative 3 MiB compressed dry-run budget. Keep all infrastructure unprovisioned. Commercial eligibility and privacy remain provisioning gates (sources in DEPLOYMENT.md).
Alternatives: switch to Cloudflare's currently recommended vinext path or enable paid Workers/R2. Rejected because owner requires OpenNext and PKR 0 recurring cost.
Consequences: actual baseline Worker is comfortably below budget; CPU and live provider integration still need Phase 7 acceptance. Free-tier pausing/quotas prevent an uptime guarantee.

## 2026-12-11 — Database authority and fail-closed foundation

Context: a single doctor works across clinics; frontend-only conflict checks are unsafe.
Decision: range-only GiST exclusion across every active appointment, UUID idempotency key plus request hash, and RLS/private grants immediately in each creation migration. No staff scheduling/contact writes or booking RPC until transactional availability/duration validation is implemented in Phase 4. Doctor manages content; receptionist reads operational rows. Only trusted provisioning can create staff roles.
Alternatives: per-clinic exclusion (unsafe cross-clinic), application locks (not transactional), or a premature booking endpoint (outside scope).
Consequences: schema is ready for later workflows without exposing partially implemented booking. No automatic requested-appointment expiry until owner approves a policy. Clinic exception model supports one closure or replacement interval/day; multiple override intervals require an explicit schema increment later. Overnight rules are split at local midnight.

## 2026-12-11 — Credential-free database verification

Context: no local Docker/PostgreSQL executables or hosted credentials were available.
Decision: use PGlite only as a development test dependency, execute unchanged migrations with synthetic Auth roles/users, and test real RLS and SQL constraints. Keep hosted/concurrent-connection tests explicitly pending.
Alternative: string assertions on SQL cannot establish policy behavior. Provisioning a hosted database is unauthorized and unnecessary for scaffolding.
Consequences: substantive database regression tests run locally and in CI without secrets. Hosted Supabase compatibility still requires integration verification; no free-tier clinical-data suitability is assumed.

## 2026-12-11 — Dependency security and owner instructions

Context: adapter transitively resolved Terser affected by GHSA-6jpm-p5cq-9q44; Next dev appended managed agent instructions to the owner's AGENTS.md. Windows dev-server teardown also stalled after a passing browser assertion.
Decision: override Terser to patched 5.51.3, preserving adapter compatibility, and recheck audit/builds. Disable Next agentRules and experimental.agentUpgrade to preserve authoritative owner text; review bundled framework docs directly. Run Playwright against the production build instead of next dev.
Alternatives: npm audit --force suggested an incompatible old adapter; accepting generated instruction edits would alter owner documentation without need.
Consequences: audit reports zero vulnerabilities. Maintain manual security review during upgrades. Browser tests require npm run build first. No frontend theme or facts about the doctor were invented.

## 2026-12-11 — Standing authorization to publish Git history

Context: owner explicitly requested publishing existing commits and authorized future pushes without repeated permission requests, with frequent meaningful commits.
Decision: configure the supplied GitHub repository as origin and publish the existing ten-commit history to initial main and feature/foundation branches. The remote had no refs immediately before publication, so creating main requires no merge or history rewrite. Record standing push authorization in AGENTS.md and README; commit each independently useful completed change and push normally. Keep feature branches for subsequent development.
Alternatives: leave the commits local or publish only a feature branch. These would not fully meet the owner's publication goal for the empty repository.
Consequences: no squash, altered dates/authors, force push or fabricated commits. Authorization does not extend to merges, deployment, billing or later development phases. GitHub contribution eligibility remains subject to its rules and the author's linked email.

## 2026-12-11 — Owner-approved repository-format conversion

Context: pushes failed because the local repository was SHA-1, while GitHub's capability advertisement explicitly reported object-format=sha256 and an unborn main branch. Protocol v0 retry also failed. No remote refs were created.
Decision: owner explicitly approved converting a separate copy and publishing all preserved commits. Use Git fast-export/fast-import into SHA-256, verify every message, author/committer identity and timestamp, parent sequence and every committed file's bytes, and retain the original SHA-1 repository locally. Activate the converted repository for future normal pushes. New hashes are required by the different object format; record original IDs as historical references.
Alternatives: create a different SHA-1 GitHub repository or leave the work local; neither fulfills the requested destination. Do not flatten the history into a single commit.
Consequences: all meaningful contributions are preserved with new SHA-256 IDs. Backup/conversion directories stay ignored; no force push, remote deletion, fabricated timestamps or unrelated history rewrite is authorized.

## 2026-12-11 — Phase 2 staff access and credential boundary

Context: owner authorized Phase 2; there is no provisioned Supabase project, and SMTP/domain is unavailable.
Decision: implement server-only password login, invitation acceptance, local-session logout, protected placeholder pages and a staff-session API. Use Auth getUser plus a fresh current RLS staff query; allow active doctor/receptionist, with explicit doctor-only guard. Do not trust user metadata, session payload roles or UI visibility. Defer live setup to owner-approved region/terms selection and use synthetic provider/DB fixtures for tests.
Alternatives: client-only guards or trusting a cached role allow unauthorized/stale access. Building CMS/scheduling is outside this phase.
Consequences: application auth is implemented but live Auth acceptance remains pending. A narrow checked StaffDatabase projection types current staff reads until full schema generation is available; it is not represented as generated schema output. No new migration is needed because Phase 1 already supplies staff roles/RLS.

## 2026-12-11 — Server-only cookie sessions and adapter caveat

Context: Server Components cannot persist refreshed cookies, and Cloudflare must not cache authenticated responses.
Decision: per-request @supabase/ssr clients, HttpOnly host-only HTTPS/SameSite=Lax cookies, exact-Origin mutations and 8 KiB JSON bounds. Next Proxy maintains refresh cookies before render; layouts/pages/APIs independently enforce roles. Use no-store and private response headers on auth/private paths; fixed redirects only. Refactor env requirements so login does not require service-role, Turnstile or email keys.
Alternatives: browser-token storage increases exposure; in-memory Worker rate limiting is ineffective. Supabase's persistent Auth limits are retained and provider 429s preserved.
Consequences: 8-hour browser cookie lifetime is renewed on refresh, not an absolute provider session limit. OpenNext warns Node Proxy support is experimental; local generated Worker smoke checks passed, but hosted refresh/acceptance is still a release gate. Architecture remains Next/OpenNext/Cloudflare/Supabase, with no paid components.

## 2026-12-11 — Operator invitations without outbound email

Context: staff must be invite-only without a mandatory verified email sender or public role-assignment endpoint.
Decision: trusted local admin.generateLink command inserts the operator-selected staff role and writes a fragment invitation into an ignored restricted directory; owner manually shares it privately. The browser removes the fragment from history and POSTs it with a new password for invite verification and current-role checks. No invitation is actually generated during development. Disable signup in provider settings before real use; no signup API is implemented.
Alternatives: inviteUserByEmail/SMTP adds delivery/domain prerequisites; exposing service-role invitation creation publicly broadens attack surface unnecessarily.
Consequences: Auth user creation and staff insertion are not atomic. Failed/consumed invitations and password recovery require a trusted operator; no public password-reset flow is claimed. Document inspection/recovery/deactivation and verify live behavior before acceptance. Provider payloads and invitation URLs are never printed in logs.

## 2026-12-11 — Owner-guided hosted SQL Editor setup

Context: owner requested Supabase database setup, supplied project URL bxjwtpocjikxebvmymkw.supabase.co, confirmed an empty/new Free project and chose SQL Editor guidance. Browser connection is unavailable. Region is not supplied; no credentials were requested in chat.
Decision: retain existing migrations unchanged, guide the owner through their ordered one-time execution, add a tested read-only schema/privilege verification query, and document exact setup/Auth/local-env steps. Do not run seed data or accept patient records. Keep commercial/privacy gates pending real use and region confirmation. No paid changes or alternate architecture.
Alternatives: authenticated CLI migration requires credentials configured locally; owner explicitly preferred SQL Editor. Pretending the public project URL grants SQL access would be incorrect.
Consequences: application schema and Auth settings remain unverified until owner reports actual results. Manual SQL execution does not populate CLI migration history; reconcile it with the official repair workflow before a future CLI db push. Local verification tests cannot prove live schema state. No database reset/drop or credential exposure is authorized.

## 2026-12-12 — Explicit provisioning grants and safe diagnostics

Context: owner reported failed staff invitation. Read-only checks using local credentials established working Auth admin access, an unconfirmed requested account, no saved invitation file and a staff_profiles table-permission 403. Original migrations did not explicitly grant service_role access. No provider payloads/identities or secrets were printed.
Decision: add an incremental SELECT/INSERT grant migration for staff_profiles, without blanket table access or RLS changes. Check DB access before generating invitations, surface only fixed error stages, and regression-test these failure paths. Owner applies hosted SQL through the already selected SQL Editor workflow; no deletion/retry was performed by the agent.
Alternatives: bypassing RLS would not supply SQL privileges; broad grants exceed this provisioning need; deleting the pending account is unnecessary and unauthorized.
Consequences: the grant fix is tested locally but awaits hosted application. A rejected broad-formatting escalation identified possible access to bearer invite files; tooling now explicitly excludes private directories and formats scoped source paths, preserving ACLs. No paid services, architecture changes or real patient use introduced.

## 2026-12-12 — Correct Supabase invitation-hash validation

Context: owner successfully generated an invitation after the grant fix, then the app rejected the acceptance input. Our validator and synthetic fixtures incorrectly assumed 64 hex characters. Supabase's [GenerateTokenHash implementation](https://github.com/supabase/auth/blob/master/internal/crypto/crypto.go) uses hex-encoded SHA-224 (56 characters).
Decision: require the provider's actual 56-character representation, retain provider invite verification and password bounds, replace artificial 64-character fixtures, and add malformed-length/no-provider-call regressions. Separate token and password validation messages so missing fragments direct the user to reopen the full link.
Consequences: no database migration, password change or invitation regeneration is performed by this fix. The real token is never committed or used by automated tests. Existing browser fragment clearing remains intentional; refreshing the token-free page cannot recover the in-memory token. Hosted successful acceptance is still pending owner retry.

## 2026-12-12 — Isolated hosted role and refresh acceptance

Context: owner reports successful doctor login/logout/re-login and requested the remaining receptionist, inactive-account and refresh checks. Local credentials and the development app are available.
Decision: add and run an explicitly opted-in manual script against localhost plus the configured Supabase project. Use four newly created synthetic accounts with randomized in-memory credentials, track only their returned IDs, and clean those accounts up in finally. Do not modify existing staff, read clinical rows, send email, log credentials or run load tests. Force only synthetic cookie expiry metadata stale to exercise real SDK/server refresh.
Alternatives: mutating the owner's staff role risks lockout; trusting mocked tests alone would not establish hosted behavior; waiting an hour or changing project token lifetimes is unnecessary.
Consequences: 22 live checks passed and all four fixtures were removed. Natural JWT expiry, deployed Worker behavior and other release gates remain unclaimed. No Phase 3 feature work or paid infrastructure was introduced.
