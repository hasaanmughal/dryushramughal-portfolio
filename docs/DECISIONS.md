# Decisions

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
