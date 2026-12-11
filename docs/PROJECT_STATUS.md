# Project status

Date: 2026-12-11 (Asia/Karachi). Phase 0 complete. Phase 1 foundation complete; hosted integration checks remain blocked. No Phase 2–7 functionality implemented.

## Publication update — 2026-12-11

Owner now authorizes normal future pushes without repeated confirmation, and commits for each completed meaningful change. Origin is configured to the supplied GitHub repository. Initial remote inspection showed an unborn main branch and SHA-256 object format; the local repository used SHA-1. Two push attempts failed before any refs were created because Git cannot transfer between these formats.

Owner explicitly approved converting a separate copy and publishing the full preserved history. Conversion preserves commit sequence, trees, messages, authors and timestamps while necessarily changing object IDs. Original SHA-1 history is retained in ignored .git-sha1-backup; the temporary conversion repository is ignored as .git-sha256-stage. The existing ten implementation commits plus this workflow/status update will be published to initial main and feature/foundation, without squash or force push. Verify final remote tips against local HEAD after publication; this report is committed before that final action. Historical reports and short hashes below describe the original SHA-1 history; use current git log for converted IDs.

No application changes in this session. Validation: whitespace/format checks and exact history-content comparison during conversion; application tests from the preceding phase reports remain the last executed app checks. No hosted infrastructure, deployment or later-phase implementation is authorized by this push instruction.

## Phase 0 report

- Inspected local folder (AGENTS.md only) and remote (no refs). Initialized feature/foundation using existing Git identity. Owner instructions preserved unchanged, including disabling Next's generated agent-block behavior.
- Created strict Next.js App Router/TypeScript scaffold, accessible unstyled placeholder, pinned npm dependencies/lockfile, lint/format/test tooling, OpenNext/Workers configuration and compressed bundle budget guard.
- Added pull-request/manual Linux CI for lint, route type generation/typecheck, formatting, unit/database tests, production build, Chromium smoke and Worker build/size checks. No deploy workflow or scheduled jobs.
- Files: root tooling/configuration, src/app/layout.tsx, src/app/(public)/page.tsx, tests/e2e, scripts/check-worker-size.mjs, .github/workflows/checks.yml, README and docs. AGENTS.md is the authoritative root file.
- Validation: lint, typecheck, formatting, Next production build and Chromium smoke passed locally. CI definition is committed but has not executed on GitHub. Initial Windows sandbox browser teardown required a rerun with process-control permission; final command exited 0.
- Initial handoff: remote configuration/push was pending owner authorization; superseded by the publication update above. No visual design finalized.

## Phase 1 report

- Created all prescribed feature/library directory boundaries, server-only public/service Supabase factories, validated startup/integration configuration, placeholder-only .env.example and environment unit tests.
- Three transactional migrations create all 15 required tables, indexes/checks/foreign keys, updated_at triggers, clinic timezone validation, global requested/confirmed overlap exclusion and unique idempotency keys/request hashes.
- Tables default private in their creation migrations. RLS grants public published reads, active-doctor CMS access and staff operational reads; inactive/unprovisioned users cannot read private rows. No staff role assignment or direct operational write grants. All schema/seed data is synthetic and unpublished.
- Files: src/features, src/lib, src/instrumentation.ts, src/types, .env.example, supabase/migrations, supabase/seed.sql, tests/unit/environment.test.ts, tests/integration/database.test.ts, docs/ARCHITECTURE.md, docs/DECISIONS.md, docs/API.md and docs/DEPLOYMENT.md.
- Validation: 16 Vitest tests passed (4 environment, 12 PostgreSQL/schema/RLS); includes cross-clinic requested/confirmed overlaps, adjacent slots, UTC equivalence, duplicate keys, invalid ranges/timezones and role restrictions. Production and OpenNext builds passed; dry-run Worker size 875.79 KiB gzip, under enforced 3072 KiB budget. Local Workers preview returned HTTP 200 and correct placeholder. npm audit reports 0 vulnerabilities after patched Terser override.
- Manual/blocked: no live Supabase, Auth/PostgREST/Storage or independent concurrent database-connection checks; no generated hosted-schema SDK types yet. No credentials, hosted migrations, media bucket, staff invites, deployment or restore test. PGlite tests use real embedded PostgreSQL with synthetic Auth stubs, not a full Supabase environment.
- Architecture: no stack deviation. Credential-free placeholder startup and embedded test database are documented foundation choices. Reserved API contracts are proposals only; no endpoints accept contacts or requests yet.

## Commit history

Original SHA-1 implementation history is listed below; publication converts these IDs to SHA-256. The publication workflow update follows this list. Use current `git log` for authoritative converted hashes.

| Hash    | Subject                                                             |
| ------- | ------------------------------------------------------------------- |
| 878e470 | docs: establish project instructions and development workflow       |
| c841496 | chore: scaffold Next.js workspace and Cloudflare build tooling      |
| 545c0b5 | feat: add module boundaries and validated server configuration      |
| a1fff48 | feat(db): add private staff and public content schema               |
| f4b4e42 | feat(db): add scheduling schema and cross-clinic overlap protection |
| d2df898 | feat(db): enforce publication and staff access policies             |
| 3176355 | test(db): execute migrations and verify constraints and RLS         |
| 7c8d297 | ci: validate foundation and OpenNext builds on pull requests        |
| b935c54 | fix: preserve owner instructions and stabilize browser smoke setup  |
| 4b7db89 | docs: record phase reports and free-tier operating gates            |

## Pending and blockers

1. Next recommended implementation: Phase 2 invite-only authentication/session/authorization, **only when instructed**. Do not add CMS, booking or guest forms prematurely. Before feature database access, generate types against a fully migrated Supabase environment.
2. Provisioning/deployment requires owner authorization, confirmed commercial-use eligibility, free-tier quota checks and provider terms review for the actual account. No paid service or billing is enabled. Documentation links and conflicting Worker-size limits are recorded in DEPLOYMENT.md.
3. Real patient use requires approved privacy obligations, Supabase region/data transfers, retention/deletion and staff access. Synthetic use only until then. No clinical records allowed.
4. Before Phase 4 launch: transactional availability/duration checks, state transitions/events, atomic rescheduling, full idempotent retry handling, bounded abuse controls, Turnstile, multi-connection concurrency tests and an owner-approved stale-request expiry policy. The exclusion constraint alone is not a complete booking workflow.
5. Before launch: manual encrypted backup/restore validation and provider outage/quota recovery. No automated free backup assumed. Email disabled pending an existing verified sender/domain and fresh terms/limits verification; no paid fallback.
6. Production Worker CPU/performance, hosted smoke tests and GitHub CI execution remain unverified. Local OpenNext warns about Windows support and generated-code nullish-coalescing optimization; build and local preview succeeded. Use Linux CI/WSL for future adapter failures.
