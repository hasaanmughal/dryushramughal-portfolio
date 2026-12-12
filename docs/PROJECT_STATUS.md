# Project status

Brevo replacement-key follow-up (2026-12-12): owner supplied a masked new-key screenshot with IP blocking enabled and reported updating local configuration. Read-only account/sender probes still classify HTTP401 as key-not-found, not an IP rejection. Boolean-only local checks confirm the saved key does not match the screenshot's visible ending, is not inherited from the parent environment, and has no mask characters, whitespace or duplicate entries. No key ending/value, IP or account data is recorded here. Ask owner to save the complete new value in the exact project .env.local file (Ctrl+S), then recheck; do not weaken IP restrictions or assume IP blocking caused this response. No email was sent. Prior diagnostic commit 6ef1067 was confirmed pushed.

Brevo delivery diagnosis (2026-12-12): owner received the safe send-failure message. Read-only account and sender API probes both returned HTTP401/unauthorized. A second account probe classified the response as key-not-found, not unrecognized-IP, resource permission denial or account activation failure; no raw provider message, address, IP, code or key was printed. Presence/shape-only local inspection showed API-key prefix, no outer whitespace, no duplicate BREVO_API_KEY and no SMTP-key prefix. Owner must generate/copy a complete current API key directly into ignored .env.local, restart the dev server and retry once after cooldown; do not send the key in chat. No email was sent by diagnostics and no source change/test rerun was needed. Earlier booking-controls commits through 51b6891 are now confirmed pushed. Sender/account activation and real delivery remain unverified until authentication succeeds.

## Latest booking controls — country search and display timezone

2026-12-12. Owner requested timezone options and searchable phone country codes. Implemented a supported-IANA/UTC display timezone selector with clinic-default option, clear clinic-local date label and calendar dates in converted slot labels. Receipt follows the display choice; actual UTC slot, clinic schedule, API fields and database are unchanged. Added accessible country picker/search (name, ISO country code, calling code), default Pakistan +92, local-number parsing and international normalization, impossible-length/text/extension rejection and in-form guidance. Uses pinned free MIT libphonenumber-js 1.13.18/min; no geolocation, lookup API, paid dependency or infrastructure. Existing server validation and email OTP remain independent; no phone ownership check is claimed.

Files: phone/timezone helpers, phone component, booking form/slot picker, shared CSS, package/lockfile, five input regressions and architecture/API/decision/status docs. npm changed only the new package lock entries after preserving existing four-space lockfile formatting. Checks: five focused input tests, typecheck, lint, full formatting/whitespace and isolated Next production build passed. Native browser preview verified timezone selector changes available-time label to UTC while preserving clinic date label, then restored clinic default; country search for United Kingdom showed its +44 option. No form submission, email send or appointment creation occurred. Worker build/size and hosted OTP acceptance were not rerun/claimed. Historical missing timezone/country controls are superseded. Both booking gates/email remain temporarily enabled for the approved synthetic acceptance; patient use/deployment still blocked pending the previously documented release gates. Generated next-env.d.ts was restored by ordinary type generation and is not included.

Commits for booking controls (documentation handoff follows):

- 22f3b45 — build(deps): add maintained international phone metadata
- e340e49 — feat(booking): normalize international phones and timezone labels
- 924837b — feat(ui): add country search and booking timezone selectors

Hosted fixture completed (2026-12-12): public-key RPC verification subsequently confirmed six available slots for 2026-12-13 in Asia/Karachi, without appointment creation. after owner restored the correct SQL Editor window, agent created a separate snippet and executed the reviewed guarded synthetic fixture. Observed SYNTHETIC_BOOKING_OPTIONS_READY, test_date=2026-12-13, timezone=Asia/Karachi. Refreshed /book and visibly selected the labelled synthetic clinic. Initial public counts had been zero; the fixture now supplies the test clinic/service and one-day interval without changing grants or existing data. A subsequent native browser capture failed while selecting the remaining options; complete UI date/slot selection is not claimed. No code was sent and no appointment was submitted. The created fixtures must be unpublished/deactivated and booking switches disabled after acceptance. The prior pending-execution note is superseded. During unreliable clipboard input, unrelated clipboard content appeared in the new private snippet; agent cleared it without execution, replaced it using direct text entry and told owner to rotate it if it was a credential. No content/value from that incident is retained in this documentation. Commits 38950e1, 6ca71ed and 8ca369b were confirmed pushed.

Booking choice setup (2026-12-12): owner reports empty clinic/service/time selectors. Anonymous hosted reads confirmed zero visible clinic/service IDs without errors. Added a clear empty-choice notice and prepared supabase/fixtures/booking-acceptance.sql for the approved synthetic test. It creates only one labelled clinic/service plus tomorrow's 09:00–12:00 Karachi replacement interval, preserves matching fixtures and rejects reserved-ID mismatches. Disposable local PostgreSQL probe verified two runs create only those three records, expose six slots, create no appointments and reject a conflicting existing label without overwriting it. Typecheck/lint passed for the UI update. Hosted fixture execution is not yet claimed: restricted operator API correctly returned 42501 before any creation; no grants were broadened. The unused direct-API preparation script was removed. Native Supabase window is minimized and cannot be captured; owner was asked to restore SQL Editor or run the prepared file. Existing booking/email test switches remain on; no email or booking was submitted by this setup step. Commits: 38950e1 (test(scheduling): prepare guarded synthetic booking choices), 6ca71ed (fix(booking): explain empty clinic and service choices); documentation handoff follows.

Hosted email migration update (2026-12-12): owner reports migration 006 success and verifier BOOKING_EMAIL_CHECKS_PASSED with database_booking_enabled=true. Do not rerun 006. Agent enabled EMAIL_ENABLED=true in ignored .env.local after presence-only checks of saved sender/API key. Local booking flag remains true under the approved synthetic-only acceptance scope. No actual code delivery, successful Siteverify submission or appointment creation is yet claimed. Next restart dev server and have owner request a code to an owner-controlled mailbox, confirm delivery and complete a synthetic booking. Restore booking switches false after acceptance. Earlier unapplied-migration/email-disabled notes are superseded.

Brevo setup progress (2026-12-12): presence-only checks now confirm BREVO_API_KEY and EMAIL_FROM saved in ignored .env.local. Consolidated duplicate EMAIL_ENABLED entries to one false value, preserving credentials without display. Local booking flag remains true for the approved synthetic test. Owner explicitly confirms migration 006 and its verifier have NOT run; apply only 006 once next, then verify-booking-email.sql. No send, hosted OTP state or booking success is claimed. Prior five commits through 9e1644e are now confirmed pushed successfully by Git output. Earlier missing-key/publication-pending notes are superseded.

## Current handoff — mandatory booking OTP via Brevo

2026-12-12. Owner explicitly selected their Gmail sender, mandatory email verification before guest submission, and Brevo. Updated AGENTS.md with this owner amendment, superseding optional Resend/email-independent guest bookings. Staff walk-ins retain optional email. Added incremental migration 006 (private HMAC digest/counter/proof state, service-only issuance/check/invalidation RPCs, atomic proof consumption in booking), strict request/verify APIs, mandatory guest input schema/handler, server-only Brevo HTTPS adapter, email configuration validation and form controls. No new dependency, patient account, paid resource, inquiry/inbox workflow or clinical field was introduced.

Codes expire ten minutes after issuance with five persistent attempts. Sends enforce one-minute cooldown, three/email and ten global/15-minute requests plus 200 global/rolling-day attempts, within Brevo's 300/day quota when this is the only sender. Provider failure counts toward budgets and invalidates the code best effort. Resend invalidates older unconsumed verification; one-use Turnstile hashes cover sends and booking. Email-bound 256-bit proofs live only in component memory, with hashes consumed atomically on success. Failed slots preserve verification and identical idempotent retries preserve receipts. Private verification metadata is pruned on access after 24h. No provider bodies, email values, codes or keys are logged/committed.

Executed: full suite 133 passed before the final additional fail-closed route regression; the expanded affected route suite is checked separately. Typecheck/lint and isolated Next production build passed. Six dedicated SQL cases also executed the new read-only verifier successfully. Updated real PostgreSQL independent-connection fixture check passed all nine concurrency/DST cases and cleaned up its isolated server/directory. Two sandboxed starts failed before data and were cleaned; running the same test with reviewed escalation passed. Fresh Worker build/size/browser form-submission checks are not claimed for this increment.

Hosted/manual: migrations 004/005 already owner-applied; 006 is NEW and not yet applied. Owner must apply 006 once, then supabase/verify-booking-email.sql; do not repeat older files. Brevo account/sender/API key setup is pending; owner requested setup instructions and was given Free account, verified sender and API-key steps. Last presence-only local check: BREVO_API_KEY/EMAIL_FROM missing, EMAIL_ENABLED=false. New guest submissions fail closed until configured. Both booking gates were previously owner-enabled temporarily for synthetic acceptance; local application flag remains true, database true by owner report. Restore both false after that test; no patient launch/deployment is authorized. Brevo may rewrite Gmail From addresses and must approve/accept the sender/account; real inbox delivery, hosted OTP/booking/staff flow and provider/privacy/retention review remain blocked. See BOOKING_EMAIL.md for concrete setup, contracts, failure behavior and evidence boundaries.

Files: migration006 and verifier; SDK types; Brevo adapter/env/example/offline runner; new verification handlers/routes/component and existing booking schema/handler/form; SQL/HTTP/adapter regressions and updated synthetic scheduling fixtures; instructions, API/architecture/decisions/deployment/scheduling/readme and BOOKING_EMAIL.md. No secrets or local env files are included. Final expanded appointment route suite passed six tests, then typecheck, lint, full formatting and whitespace checks passed. The production build's generated next-env.d.ts change was restored by normal type generation and is not committed.

Commits (documentation handoff follows; see Git log for its own hash):

- `b952b05` — feat(db): enforce email verification in guest booking transactions
- `0563093` — feat(email): add free Brevo transactional code delivery
- `0d60980` — feat(api): add bounded booking email code and proof endpoints
- `b69ef82` — feat(booking): require guest email verification before submission

Live widget check (2026-12-12): owner reports database gate true and restarted dev server. Native Chrome inspection of localhost:3000/book initially showed a disabled preview. Found duplicate APPOINTMENTS_ENABLED entries in ignored .env.local; consolidated to one true entry for the approved synthetic test. Reloaded browser: enabled form mounted Cloudflare widget, whose accessibility tree showed Success! without challenge interaction or form submission. This proves client widget success only; server Siteverify and hosted booking remain unverified. Both gates are temporarily enabled for synthetic acceptance; disable after testing. No secrets were recorded. next-env.d.ts was already modified by development tooling and is not included in this documentation commit.

Synthetic activation (2026-12-12): owner explicitly approved temporary synthetic-only booking activation and disabling both gates after acceptance. Agent set APPOINTMENTS_ENABLED=true in ignored .env.local; presence-only checks confirmed both Turnstile keys and a sufficiently long abuse secret. Configured site origin is http://localhost:3000. Hosted database activation still awaits owner SQL Editor execution because dashboard automation is unavailable. No challenge/booking success is yet claimed. Owner must restart the local dev server and use synthetic contact details only. After acceptance restore local flag false and database enabled=false. This supersedes earlier local-disabled notes only during this scoped test; real patient use remains blocked.

Local Turnstile update (2026-12-12): owner added both widget keys to ignored .env.local. Presence-only inspection confirmed both are populated and APPOINTMENTS_ENABLED=false; no values were displayed. This is configuration evidence, not successful live challenge verification. The disabled booking form does not mount the widget. Next is explicitly scoped synthetic-only activation and live challenge/booking acceptance; database gate remains last owner-verified false. Earlier missing-key statements are superseded. No runtime code changed or tests rerun for this configuration-only check.

## Current handoff — expiry, hosted schema and genuine concurrency

2026-12-12. Owner requested finishing the remaining Phase 4 setup, selected **24h unconfirmed-request expiry**, and confirmed **ap-northeast-1 (Tokyo, Japan)**. Implemented incremental migration 005 rather than rewriting committed migration 004. Requested rows at least 24h old cancel on the next scheduling access, under the same advisory transaction lock, with one `expired` system event and audit metadata. Confirmed rows do not expire. Processing is bounded to 500/call and is lazy, not a background cron guarantee. Staff GETs process expiry before reading; receipt/UI copy distinguishes original submission from live status. Retention/deletion remains separate.

Hosted SQL: owner reports both 004 and 005 ran successfully, then the updated verifier showed SCHEDULING_CHECKS_PASSED and database_booking_enabled=false. **Do not rerun these files.** The agent did not execute dashboard SQL: browser access host was unavailable, and minimized/restored native Chrome state capture failed. Agent subsequently ran seven public-credential permission probes against hosted Supabase; anonymous booking/expiry/status/reschedule and private table reads were denied with SQL42501. No hosted appointments/accounts were created, booking was not activated and no secrets/provider payloads were printed.

Independent concurrency: found existing PostgreSQL 18.1, added a manual isolated-cluster verifier using separate psql connections and shared synthetic provider catalog stubs. Nine checks passed: one cross-clinic winner/event, shared-key identical receipt/event, changed-payload conflict, one staff revision winner, reschedule-vs-booking conflict, no surviving overlap and real 23/25-hour DST boundaries. The owned localhost-only server was stopped and its checked generated directory removed; existing PostgreSQL servers were not touched. This resolves the local independent-connection gap, not hosted HTTP/Auth/Turnstile/Worker acceptance. Initial harness pipe/environment problems were corrected and all owned artifacts cleaned before the successful run.

Local configuration: generated a >=32-character BOOKING_ABUSE_SECRET directly into ignored .env.local without output and explicitly kept APPOINTMENTS_ENABLED=false. Supabase database gate remains false by owner verification. Turnstile site/server keys are still missing at the last check; owner was given Free development-widget instructions and must enter keys locally, never in chat. No billing, provider signup/terms acceptance, production activation or deployment was performed by the agent. Tokyo region is recorded but does not approve privacy/provider suitability, retention or clinical use.

Validation: 121 unit/integration tests passed (including three new expiry cases); 39 focused SQL scheduling/foundation checks passed during development; native PostgreSQL nine checks passed; hosted permission-only seven checks passed; typecheck/lint passed and the isolated Next production build passed. Full Worker build/size/browser suites were not repeated for this small incremental SQL/API update; prior Phase 4 results remain historical. New manual utilities are opt-in, not CI/scheduled traffic.

Files: migration005/verifier; generated DB types; staff scheduling handler and receipt/disabled-state copy; shared test bootstrap export; real PostgreSQL and hosted permission scripts/package commands; expiry regressions; architecture/API/setup/deployment/scheduling/status/decision/readme docs. Next: owner finishes Turnstile local configuration, then approved synthetic end-to-end widget/hosted scheduling acceptance. Keep both booking gates off until an explicitly scoped test activation or approved rollout. Phase 5 and deployment have not been started. Commit hashes for this increment follow in the publication update; no hosted success beyond the evidence above is implied.

Publication commits for this increment:

- `c47ff98` — refactor(test): share synthetic provider catalog bootstrap
- `6283454` — feat(db): expire unconfirmed requests after 24 hours
- `a704e54` — feat(appointments): process expiry on reads and clarify receipt status
- `d33283f` — test(scheduling): verify independent races and hosted access boundaries

The documentation handoff follows these commits; inspect Git history for its hash. Remote publication is verified separately after pushing.

## Current publication handoff — Git hold lifted

2026-12-12. Owner requested committing the accumulated frontend and Phase 4 implementation before hosted migration. The earlier Git deferral is lifted; normal standing push authorization applies to the supplied origin. Work is grouped into the 12 independently meaningful implementation/test commits below, followed by the documentation handoff commit. Branch remains feature/public-content-cms; no squash, rewrite, merge, remote change, deployment or booking activation.

Current validation rerun: all 118 local tests passed, lint passed, route generation/typecheck passed, formatting and whitespace checks passed. Runtime source is unchanged from the earlier successful production/OpenNext builds, four focused browser checks and 1513.50 KiB compressed Worker dry run; those expensive checks were not repeated for commit-only work. Real environment files, invitation links and generated artifacts remain ignored and outside these commits.

| Commit  | Subject                                                                 |
| ------- | ----------------------------------------------------------------------- |
| b203c08 | feat(ui): establish reference theme and shared site components          |
| 433c73d | feat(portfolio): build responsive home profile and reading pages        |
| 8416079 | feat(resources): add research clinic and testimonial destinations       |
| 89e70fe | feat(admin): add publishing dashboard and styled staff workspace        |
| 6719f00 | feat(cms): validate form inputs and preview saved content               |
| 8cf7eb1 | test(ui): cover mobile navigation and supporting page routes            |
| e3e4f23 | feat(db): add transactional scheduling and reservation safeguards       |
| 940deac | build(db): generate scheduling RPC and timezone snapshot types          |
| 2b94ce9 | feat(booking): validate scheduling inputs and Turnstile challenges      |
| cae4be2 | feat(api): add protected scheduling and guest booking endpoints         |
| 29c03d2 | feat(scheduling): add booking availability and staff management screens |
| a5eb388 | test(scheduling): verify transactional conflicts and access boundaries  |

The documentation commit follows this list; use git log for its hash and the branch tip. Historical uncommitted/Git-deferred notes below are superseded by this explicit owner request. Next remains manual one-time hosted execution of the new scheduling migration and safe verifier, with both booking switches off. Turnstile setup, privacy/region/retention/expiry decisions and hosted/independent-connection acceptance remain pending as detailed in SCHEDULING.md. Git publication does not resolve or authorize those runtime gates.

## Latest handoff — Phase 4 implementation, activation blocked

2026-12-12 (Asia/Karachi). Owner authorized implementing Phase 4. Implemented locally: weekly availability rules, closure/replacement exceptions, timezone-aware UTC slot generation, guest requests, immutable idempotent receipts, global cross-clinic conflict protection, staff filters/pagination, walk-ins, checked status changes, atomic rescheduling and history. Public /book and protected /admin/appointments and /admin/availability extend the existing theme; scheduling links are in the staff sidebar. No Phase 5 inquiry/email/notification workflow was added.

Database: new one-time 202612120004_scheduling_transactions.sql retains the GiST exclusion, adds a single-doctor advisory transaction lock, doctor-only availability policies/audit, booking/status/reschedule/slot/day-boundary RPCs, timezone snapshots and private receipt/challenge/limit/gate tables. The database gate is installed false. Direct appointment/event writes and anonymous reads remain denied. Guest mutation RPC is service-role-only after HTTP Origin/Zod/Turnstile checks; staff RPCs independently check current active role. A five-verified-attempt/15-minute persistent global cap and token-hash reuse guard work across Workers without storing IPs or raw tokens. APPOINTMENTS_ENABLED also defaults false.

Files: new scheduling SQL and safe verifier; src/features/appointments schemas/handlers/choices/components; src/features/availability/editor.tsx; versioned public/admin scheduling routes; /book and protected scheduling pages; typed service client, generated SDK JSON/RPC/table types and generator support; environment example/startup validation; UI navigation/gated copy; scheduling tests; SCHEDULING.md and architecture/API/decision/deployment/status/readme updates. Existing uncommitted frontend work was preserved. No production dependency, hosted service, billing, deployment or real patient record was introduced.

Executed checks: **118 local unit/integration tests passed**, including 18 real embedded PostgreSQL scheduling tests and existing schema/RLS regressions. The changed Turnstile/HTTP ordering was then rechecked with seven focused tests passing. Four focused browser checks passed for disabled booking, staff route protection, public navigation and invalid/private content routes. Type generation/typecheck, lint, formatting and whitespace checks passed. Next production build and OpenNext build passed. Wrangler dry-run measured **1513.50 KiB gzip**, within the conservative 3072 KiB budget; it did not deploy. The scheduling verifier was executed against the local migrated database and returned SCHEDULING_CHECKS_PASSED with database_booking_enabled=false. No hosted migration, live Turnstile, hosted appointment flow or authenticated scheduling-browser success is claimed. Windows/experimental Node Proxy adapter warnings remain release risks.

Important test boundary: the competing-call test uses one PGlite connection. Independent PostgreSQL connections, real concurrent HTTP/PostgREST requests and deployed Worker runtime/CPU/session acceptance are blocked pending approved synthetic staging setup. The global exclusion and transaction locks are implemented, but those additional acceptance checks remain mandatory before launch. Full region-specific DST acceptance is also pending; current tests cover UTC equivalence, local-midnight boundaries, durations and collisions.

Required manual setup: owner applies only the new scheduling migration once via SQL Editor, then runs supabase/verify-scheduling.sql (no contacts/secrets returned). Do not rerun older migrations or seed/reset hosted data. Keep both booking switches false. Configure Turnstile hostname/site/server keys and a locally generated >=32-character BOOKING_ABUSE_SECRET privately before synthetic activation. No credentials should be sent in chat. Follow SCHEDULING.md for separate database/application activation after approval, safe rollback and migration-ledger reconciliation.

Pending policy/acceptance: applicable privacy/provider terms, region/data transfer, retention and encrypted backup/restore; owner-approved stale-request handling; synthetic hosted verification and independent-connection concurrency. Requested reservations never auto-expire. Until a policy is approved, staff explicitly reject/cancel stale requests with events; capacity is never silently freed. Walk-ins use generated future slots rather than bypassing availability or backfilling past records. Choice lists are bounded to 50 published resources; expand pagination before supporting larger catalogues. No public appointment lookup/cancellation is authorized by a reference alone.

Git: branch/head remain feature/public-content-cms / f330260. No commits or pushes were made under the owner's earlier explicit instruction to defer Git work; this task does not sweep prior uncommitted frontend changes into history. The standing authorization remains recorded for normal workflow when that specific hold is lifted. Current work is reviewable in the dirty tree, including documentation. Next: apply/verify the new SQL while keeping booking disabled, resolve the policy gates and run approved synthetic hosted/concurrency acceptance. Do not call this phase production-ready or activate patient booking yet.

## Latest extension — supporting pages and publishing dashboard

2026-12-12. Owner requested missing screens in the established theme, including dashboard and case studies. Added /resources, /case-studies, /publications and UUID publication reading pages, UUID service detail pages, /clinics, /testimonials, /admin/guide and doctor-only saved-content previews at /admin/content/:resource/:id/preview. Enhanced /admin with a publishing banner, actual profile status, bounded per-area recent counts, recent additions and direct editor/preview links. Receptionists retain a separate role-appropriate overview. Footer/Explore navigation and service-card links expose the new pages.

No case-study content model exists: its landing page has a deliberate empty state and related research labelled separately. No clinical stories, ratings, statistics or patient data were invented. Public details validate UUIDs and use anonymous RLS; drafts/missing records return 404. Dashboard and staff previews use existing authenticated doctor APIs with no mutation. Counts represent the newest five records per area, using + when more exist; not exact global totals. Profile status is based on the saved profile; recent additions are sorted by creation timestamp. A staff-only preview does not publish content or establish public eligibility.

Changed/added: shared publication cards; public-detail read helper; public directory/detail pages; dashboard/preview components and admin guide/preview routes; existing sidebar/editor/footer/header/service-card integration; supporting-page CSS; one four-case unit suite and one browser route smoke flow; architecture/API/decision/frontend/status docs. No schema, environment, dependency, infrastructure, billing or deployment changes. Phase 4 and inquiry/notification work remain paused. Font/photograph/privacy/region/retention prerequisites are unchanged.

Validation: four new public-detail unit checks passed; production build passed; two focused browser flows passed (supporting pages, malformed detail HTTP 404s, anonymous preview redirect, mobile contact/FAQ navigation and overflow). Lint and type generation/typecheck passed during implementation; final formatting/whitespace/typecheck are recorded at handoff. No full database/hosted mutation/load/Worker build run was repeated for this frontend extension.

Git: still feature/public-content-cms at f330260. All frontend changes, including the previous handoff, remain intentionally uncommitted and unpushed; owner has not lifted the instruction to defer Git work. Preserve the dirty tree. No new manual setup is needed to inspect these screens locally; approved content remains owner-supplied through the existing CMS. See FRONTEND.md for route and design details. Next: owner reviews the public destinations and authenticated publishing workspace; any dedicated case-study CMS needs a separate scoped decision rather than silently treating research as patient cases.

## Latest handoff — reference-led frontend, Phase 4 paused

2026-12-12 (Asia/Karachi). Owner supplied the full visual sequence and font/colour guide, authorized the frontend workstream while away, requested focused testing and explicitly deferred Git commits/pushes until their return. **All frontend work in this handoff is intentionally uncommitted and unpushed.** Existing branch remains feature/public-content-cms at f330260; no history/remote changes, merges or deployment. This latest instruction overrides the usual end-of-session commit rule for this session.

Implemented responsive public and staff UI using the supplied palette and rounded reference layouts: shared mobile navigation/footer, hero/about, service and PKR-fee cards, public clinic contacts, article/research pages, FAQ accordion, consented testimonial carousel, styled archives/articles/errors/404, role-aware staff workspace, resource editors, image grid and authentication screens. New public page routes are /about, /services, /blog, /contact, /faq and /privacy. Existing API contracts and authorization/RLS/Origin/revision checks remain unchanged. Public data uses anonymous server repositories, with request-local profile deduplication; no browser privileged client or secret.

CMS form inputs now use appropriate email/tel/URL/numeric/date controls and shared Zod validation before fetch, associated field errors and focus feedback. File uploads reject unsupported MIME/size locally before existing server checks. Password show/hide is explicit. Integer fee zero is preserved separately from empty/null. Reduced motion, keyboard FAQ/navigation, focus indicators and contained swipeable carousels are included.

Files: src/app/globals.css; shared src/components/site; public route group layout/pages/errors; existing admin route layouts/pages and auth/content/media components; content/form-values.ts and site-data.ts; original public/images/care-illustration.svg; focused test additions; README and API/architecture/decision/frontend/status docs. No new dependency, environment variable, schema migration, external asset service, account or paid infrastructure.

Checks: lint and route type generation/typecheck passed; 12 focused form/API tests passed. Credential-free Next production build passed. Final small Playwright run passed seven offline checks, with the opt-in hosted CMS mutation test intentionally skipped. It covers mobile navigation/contact/FAQ, no mobile page overflow, booking unavailability, public invalid-route HTTP 404s, private table API denial and existing auth/invitation behavior. Desktop/mobile screenshots were reviewed as ignored local artifacts. An initial run identified a loading-boundary soft-404 regression plus two stale test locators; the boundary/locators were fixed and the final rerun passed. No live account creation, hosted mutation, full database suite, load testing or exhaustive browser audit was run for this visual work. Worker build/size was not repeated; its previous Phase 3 measurement is historical, not a measurement of the new frontend.

Deferred for owner: licensed Britti Sans webfont assets, approved professional photographs, verified CMS content/contact details and any social destinations. Local-installed Britti Sans is attempted with an Arial/Helvetica fallback; no font licence is assumed or purchased. The original local illustration is replaced automatically when a published profile photo is selected. Empty content stays honest rather than invent doctor credentials, patient statistics, prices or reviews. A darker palette mix improves small-text contrast on panels. The reference's clinical case-study pattern is adapted to public research; contact/newsletter forms are replaced with actual contact links rather than simulate submissions.

Phase 4 remains untouched: no availability, appointment form/API, booking dates, scheduling dashboard/actions or confirmation workflow. Phase 5 inquiry/newsletter/email submissions also remain absent. No pending permission request was issued while owner was away. Privacy text describes current behavior; policy/region/retention/backup and deployment/Worker acceptance still require later review before real patient use.

Next: owner previews the local app (npm run dev), reviews desktop/mobile design, supplies approved font/photos/content when ready, then handles meaningful commits/pushes as requested for tomorrow. Review this dirty working tree before starting another task; preserve all frontend changes. See FRONTEND.md for exact design/route decisions. Do not resume Phase 4, deploy or publish Git changes automatically.

## Current handoff — Phase 3 complete, 2026-12-12

Branch: `feature/public-content-cms`, based on `feature/supabase-setup`; no main merge or deployment. Owner authorized Phase 3 and normal pushes. Phases 0–3 are implemented; Phase 4 requires the next owner instruction. Historical reports below are retained as dated evidence, not current blockers where superseded by this handoff.

Implemented profile, qualifications, experience, clinics, services/whole-PKR fees, articles, publications, consented/moderated testimonials and professional-image CRUD. Minimal doctor-only admin pages live at `/admin/content` and `/admin/media`. Public portfolio/section/article pages expose eligible published records through anonymous RLS. Staff edits require current doctor authorization, Origin checks, strict bounded input, and updated-at revisions; content audits are atomic. Media is immediately public and capped to JPEG/PNG/WebP <=5 MiB, with documented signature-check and cross-service transaction limitations. No owner design, credentials or testimonials were invented; final design remains separate.

Files: two incremental SQL migrations; database type generator and synthetic PostgreSQL helper; profile/clinic/content schemas; server-only repository/handlers; public/admin Route Handlers and functional pages; media components/policies; local and hosted tests; isolated-build tooling; README and architecture/API/CMS/decision/deployment documentation. No new production dependency or paid infrastructure.

Validation executed: 85 Vitest unit/integration tests passed; lint, route generation/typecheck, formatting and whitespace checks passed; isolated Next production build passed; six offline Playwright checks passed with one intentionally skipped hosted test. The separate opt-in hosted browser test passed service create/edit/delete, including fee zero. Hosted API/Storage acceptance passed 30 checks and removed both temporary accounts, all eight tracked records and the test image. Eight anonymous zero-row content column checks passed. No owner account/content was modified. Audit metadata remains intentionally append-only. Earlier browser attempts failed because the Next development overlay intercepted the submit button; the test now hides only that tooling. Earlier offline setup loaded local credentials because PowerShell removed empty variables; the Node wrapper now supplies explicit empty values and final rerun passed.

OpenNext build passed; Wrangler deployment dry run measured **1358.43 KiB gzip**, below the conservative 3072 KiB budget. No remote application deployment or live Worker refresh/CPU acceptance is claimed. Adapter Windows/experimental Node Proxy warnings remain release risks. GitHub CI has not been claimed to run.

Manual setup: owner confirmed both new CMS migrations ran successfully in SQL Editor. Do not rerun old migrations. Existing local auth configuration suffices; no new secrets are needed for web CMS. Owner can now enter verified professional facts, upload approved public images and choose what to publish. Confirm clinic timezone before scheduling. Migration ledger reconciliation remains necessary before a future CLI database push.

Pending: Phase 4 availability/booking transactions, idempotency, cross-clinic concurrency, admin workflows/history and stale-request expiry policy; Phase 5 inquiries/optional notifications; Phase 6 SEO/security/performance; Phase 7 deployment/acceptance. Real patient use remains blocked by unresolved region/privacy/retention/provider suitability and backup/restore approval. No clinical records may be collected. Terms/free-tier and runtime gates must be refreshed before deployment; no billing was activated.

Architecture: retained Next/OpenNext/Supabase modular monolith. Deliberate tooling deviation: generate SDK application types from locally executed migrations and verify hosted column selections rather than request a management token for full hosted introspection. This is not a drift audit; generated relationships are absent because no joined SDK queries are used. Plain text avoids introducing unsafe rich HTML. Media audit/Storage non-atomic behavior and photo-reference races are explicit in CMS.md and DECISIONS.md.

| Commit  | Subject                                                               |
| ------- | --------------------------------------------------------------------- |
| 9910680 | feat(db): audit doctor content mutations atomically                   |
| bf0be98 | feat(db): protect public professional media with doctor-only policies |
| df17f1a | build(db): generate application types from migrated PostgreSQL        |
| e1afea4 | feat(profile): validate professional profile and credentials          |
| dced730 | feat(content): validate clinics and integer PKR service fees          |
| 9bc1dbe | feat(content): validate articles publications and testimonial consent |
| 7e313cb | feat(content): bound CMS resources revisions and image formats        |
| 49c02f9 | feat(cms): add authorized CRUD and published content APIs             |
| 0fa573a | feat(admin): add functional content editing and publication forms     |
| 5e8d88a | feat(portfolio): render published professional content and articles   |
| 1941ff6 | feat(media): manage approved public professional images               |
| ac5b786 | test: isolate credential-free production browser validation           |
| 6344656 | test(cms): verify hosted policies storage and browser editing         |

The documentation handoff commit follows this table; obtain its hash and verified remote branch tip with git log/ls-remote. Next action: owner reviews functional CMS and provides Phase 4/design instructions. Do not start Phase 4 automatically or merge these feature branches without authorization.

## Historical phase reports

## Live Phase 2 acceptance — 2026-12-12

Owner confirms doctor invitation acceptance, logout and password re-login, and removal of the used invitation file. Owner authorized proceeding with the remaining role/refresh checks. Added a manual `test:auth:hosted -- --synthetic` command that uses the existing running local app and hosted Supabase with four temporary synthetic accounts; it never changes the real doctor account or sends email.

Live result: 22 checks passed. Doctor/receptionist sessions and safe cookie/cache headers succeeded; doctor-only access was allowed for doctor and denied for receptionist; inactive and unprovisioned accounts were denied both at app login and with valid provider sessions; automatic SSR/Proxy refresh persisted/reused cookies; logout removed access. Cleanup reported four created/four removed. No fixture passwords/tokens/emails/user IDs or patient data are recorded. A generic SDK warning about getSession was emitted only while constructing controlled synthetic cookie metadata; application authorization continues to verify getUser/current staff roles.

Refresh test scope: the synthetic browser cookie's expiry hint was made stale while retaining a real provider-issued refresh token. This exercised actual automatic server refresh without waiting for natural JWT expiry or altering provider settings. It does not establish deployed Worker compatibility, invitation expiry/reuse or abuse behavior. No app hosting/deployment, billing or patient-use approval is implied; region/retention/privacy/commercial terms gates remain.

Validation this session: hosted checks above, all 63 local unit/integration tests, lint, route type generation/typecheck, formatting and whitespace checks. Production/Worker builds were not repeated for the manual-check/documentation-only change, and the owner's dev server was not restarted. Next roadmap work is Phase 3 content/CMS on owner instruction; further release acceptance remains documented in AUTH.md/DEPLOYMENT.md. Two logical commits record the manual verifier and live acceptance report; use git log for their hashes after handoff.

## Invitation hash validation fix — 2026-12-12

Owner reports successful SQL grant execution and a saved invitation file, followed by an acceptance validation error. Fixed an application bug: inviteSchema required 64 lowercase hex characters, while Supabase's SHA-224 invite hashes are 56. Updated safe synthetic unit/HTTP/browser fixtures, added malformed-length/non-hex regressions and clarified missing-token versus password errors. API and architecture documentation now reflect the provider's format. No real token, password or staff identity is stored here.

Checks: 63 unit/integration tests passed; lint, typecheck, formatting and whitespace checks passed. Targeted mocked invitation browser test initially failed against the already-running development server at 127.0.0.1 (fragment not captured within timeout), then passed at the owner's actual localhost origin using a temporary ignored test config. No real invite POST/password operation was made. Production/Worker builds were not rerun over the owner's running dev output; CI/production acceptance remains pending. Existing generated next-env.d.ts dev-type-path changes were preserved and excluded from commits.

Next: owner reopens the complete original invitation URL from the private file (not the cleared address bar), chooses a 12–128 character password and retries. The prior input validation failure occurred before provider verification, so this fix requires no new SQL or invitation regeneration. Do not claim successful hosted acceptance until confirmed. Privacy/region/retention and deployment gates remain unchanged. Two logical commits record this code/API/test fix and documentation handoff; hashes are available in git log after commit.

## Invitation failure recovery — 2026-12-12

Current work remains feature/supabase-setup. Owner reports Auth signup/anonymous settings and local env configured; the first staff invitation failed. Agent read-only SDK diagnostics verified the service credential's admin Auth access and matching project claim, found an unconfirmed requested Auth account, and confirmed staff_profiles returns a table-permission 403. No local invitation file was present. No secret, email, user ID or invite token is recorded here. No invitation or account was created/retried/deleted by the agent.

Fix prepared: incremental 202612120001_staff_provisioning.sql grants service_role public-schema usage and staff_profiles SELECT/INSERT only. Updated verify.sql checks these grants. Operator provisioning now checks table access before generating an invitation and reports sanitized stage names. Regression tests cover provisioning grants, failure order and safe diagnostics. Formatting/linting exclude private invitation/backup directories; restrictive ACLs are unchanged.

Validation: 57 local tests pass. Lint/typecheck, formatting, whitespace and operator script syntax checks were run for this fix; app/browser/Worker builds were not repeated because no application runtime code changed. Initial broad formatter/linter scans failed on the restricted invitation directory. Automatic approval review rejected an owner-level broad formatting retry because it could access bearer links; scoped validation and directory exclusions resolve this without elevated formatting or weakened ACLs.

Required next action: owner runs only the new provisioning-grants migration in SQL Editor and then updated verify.sql. Do not rerun the initial schema migrations or delete the pending account. After success, retry the local operator command and inspect the sanitized stage if it still fails. Hosted grant application, invitation completion, region and full Auth acceptance remain pending; no patient use or deployment approval is implied. Fix commits are recorded in git log, with final handoff hash available after commit.

Date: 2026-12-11 (Asia/Karachi). Phases 0–1 complete; Phase 2 implementation complete locally with hosted/operator acceptance pending. No Phase 3–7 workflows implemented. Current work: owner-guided database setup on feature/supabase-setup, based on feature/staff-auth; no merges into main.

## Hosted database setup preparation — 2026-12-11

Update: owner supplied a Supabase SQL Editor screenshot showing the expected SCHEMA_CHECKS_PASSED result with expected_application_tables=15. Record hosted schema metadata verification as owner-executed and evidenced by the screenshot; no direct agent SQL/connection or hosted role/Auth behavior is claimed. Do not rerun the successful initial migrations. Next: disable public signup/anonymous sign-ins and unused providers, set the matching local site origin, configure ignored .env.local, record region, then perform synthetic staff acceptance. CLI migration history repair and full schema type generation remain pending.

This evidence-recording increment changes documentation only; formatting/whitespace checks were executed. No app/database tests were rerun; the last setup run remains 51 passing local Vitest tests with lint/typecheck as recorded below. No credentials, patient data or application hosting were introduced.

Owner supplied https://bxjwtpocjikxebvmymkw.supabase.co and confirmed the project is new/empty and on Free. Owner chose guidance through SQL Editor. Region is not yet recorded. The browser host is unavailable, and the public URL does not authorize SQL execution; no hosted changes or credential configuration are claimed.

Added supabase/verify.sql, with a real embedded PostgreSQL execution test, and docs/SUPABASE_SETUP.md for ordered migrations, read-only verification, provider Auth settings and private local environment configuration. No existing migrations changed and no seed data was run. Metadata checks do not replace hosted Auth/RLS behavior acceptance. Manual SQL Editor execution will need CLI history reconciliation before future db push.

Last checks in this setup session: 51 Vitest tests passed, including the new verification script; lint, route generation/typecheck, formatting and git diff --check passed. App/browser/Worker builds were not repeated for this SQL-check/documentation-only change; their last executed results are in the Phase 2 report. No credentials, real contacts or provider accounts were created by the agent.

Initial preparation next step was to run the migrations and verification; the owner-supplied success evidence above now supersedes that pending status. Remaining: record region, disable public signup/anonymous/unused providers, configure keys only in ignored .env.local and perform synthetic Auth acceptance. No real patient or commercial use until provider/privacy/retention gates are resolved. Keep Free with no upgrades/add-ons.

Setup commit: 28252ad — test(db): add read-only hosted schema verification. The setup-guide/status handoff commit follows it; use current git log for that SHA-256 hash. The phase report below remains historical for the staff-auth implementation.

## Phase 2 report — 2026-12-11

- Implemented server-only Supabase password login, verified invitation acceptance/password setup, current-session logout, cookie refresh in Next Proxy, current active-staff checks and doctor/receptionist guards. Unconfigured/provider-failure paths fail closed. No patient workflows, public signup, role-assignment API or final visual design were added.
- Pages: /admin/login, /admin/accept-invite, /admin/access-denied, protected /admin and doctor-only /admin/access. APIs: POST /api/v1/auth/login, /accept-invite and /logout; GET /api/v1/admin/session. Layout/page/API guards are independent of Proxy and UI visibility.
- Security: HttpOnly host-only Secure-on-HTTPS/SameSite=Lax cookies; no browser Supabase/localStorage token handling; exact configured Origin checks; bounded strict JSON; safe error messages; private/no-store/no-referrer/noindex headers; current-role lookup through RLS on every protected request; provider rate limits and 429 handling. Login no longer depends on service-role/Turnstile/email secrets.
- Invite-only setup: trusted local operator command uses admin.generateLink and inserts the chosen staff role; a restricted ignored invitation file contains a fragment link, which the owner shares manually. No email/domain dependency. Script syntax was checked; it was not run against a provider, and OS ACL behavior still needs manual acceptance. Auth/database provisioning spans services and is not atomic; failure/recovery is documented in AUTH.md.
- Files: src/features/auth domain/gateway/handlers/session/page helpers/components; src/lib/supabase/session.ts; src/lib/security/auth-http.ts; src/proxy.ts; src/types/database.ts; staff pages and /api/v1 routes; scripts/invite-staff.mjs; auth unit/integration/browser tests; env/startup configuration; .gitignore, package.json, README and architecture/API/Auth/deployment/decision/status documentation. No new dependencies or SQL migrations were needed.
- Checks executed: 50 Vitest unit/integration tests passed; 4 Playwright browser tests passed; lint, route generation/typecheck, formatting, whitespace checks and production Next/OpenNext builds passed. Operator script passed node --check. Worker dry run is 1305.41 KiB gzip (<3072 KiB enforced budget).
- Runtime validation: generated Worker preview with synthetic public configuration returned / and /admin/login 200, anonymous /admin → /admin/login 307, session API 401, cross-site login 403 and invalid same-origin login body 400, with private cache headers. Preview was stopped. No real Supabase Auth request or provisioning was performed. These checks do not verify live successful login/refresh/invitation expiry.
- Git: standing authorization used for normal pushes to origin/feature/staff-auth. No squash, merge, force push, deployment or billing change. Existing main/foundation history is preserved; remote CI execution has not been observed.

| SHA-256 short hash | Phase 2 subject                                                     |
| ------------------ | ------------------------------------------------------------------- |
| 1721a18            | refactor(config): separate staff auth from optional integrations    |
| e3e58fa            | feat(auth): enforce active staff roles and invitation lifecycle     |
| 8db896d            | feat(security): validate auth origins and bound request bodies      |
| fdbd7b6            | feat(auth): maintain server-only Supabase cookie sessions           |
| abca4d6            | feat(api): add staff login logout invitation and session routes     |
| 56fcdb6            | test(auth): cover cookie isolation and protected HTTP adapters      |
| 597e233            | feat(admin): add staff sign-in and role-protected placeholder pages |
| 2aa28a3            | feat(auth): add trusted email-independent staff invitation setup    |
| 66112f4            | test(auth): exercise protected pages and invitation browser flow    |

The phase handoff documentation commit follows this table; use git log for its hash. Original Phase 0–1 SHA-1 references below are historical; the active/published repository uses SHA-256.

Required manual acceptance before real staff use: approve Supabase account terms/free tier and region, apply migrations, disable public signup/anonymous/unused providers, configure actual keys privately, provision synthetic staff through the trusted script, and verify real login, invitation single use/expiry, cookie refresh, logout, deactivation, role restrictions and provider throttling. No patient use until privacy/retention/data-location approval. Full generated Supabase schema types remain pending; auth currently uses a narrow typed projection with runtime validation.

Compatibility risk: OpenNext warns Node Proxy/middleware support is experimental and not officially maintained. Local Worker checks pass, but hosted authenticated-refresh checks remain a release gate. No architecture substitution was made. Next recommended work is manual Phase 2 acceptance, then Phase 3 public content/CMS **only on owner instruction**.

## Publication update — 2026-12-11

Owner now authorizes normal future pushes without repeated confirmation, and commits for each completed meaningful change. Origin is configured to the supplied GitHub repository. Initial remote inspection showed an unborn main branch and SHA-256 object format; the local repository used SHA-1. Two push attempts failed before any refs were created because Git cannot transfer between these formats.

Owner explicitly approved converting a separate copy and publishing the full preserved history. Conversion preserves commit sequence, trees, messages, authors and timestamps while necessarily changing object IDs. Original SHA-1 history is retained in ignored .git-sha1-backup; the temporary conversion repository is ignored as .git-sha256-stage. The initial eleven-commit history was published and verified on main and feature/foundation at 6129ab4 (SHA-256), without squash or force push. Historical reports and short hashes below describe the original SHA-1 history; use current git log for converted IDs.

That publication-only session changed no application code and verified whitespace/format and exact history content during conversion. Subsequent Phase 2 implementation/checks are reported above. No hosted infrastructure or deployment was authorized by the push instruction.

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

1. Phases 2–3 are now implemented and hosted synthetic acceptance is recorded in the current handoff. Phase 4 still requires owner instruction. Do not add guest booking/inquiry forms prematurely; review hosted schema drift before deployment.
2. Provisioning/deployment requires owner authorization, confirmed commercial-use eligibility, free-tier quota checks and provider terms review for the actual account. No paid service or billing is enabled. Documentation links and conflicting Worker-size limits are recorded in DEPLOYMENT.md.
3. Real patient use requires approved privacy obligations, Supabase region/data transfers, retention/deletion and staff access. Synthetic use only until then. No clinical records allowed.
4. Before Phase 4 launch: transactional availability/duration checks, state transitions/events, atomic rescheduling, full idempotent retry handling, bounded abuse controls, Turnstile, multi-connection concurrency tests and an owner-approved stale-request expiry policy. The exclusion constraint alone is not a complete booking workflow.
5. Before launch: manual encrypted backup/restore validation and provider outage/quota recovery. No automated free backup assumed. Email disabled pending an existing verified sender/domain and fresh terms/limits verification; no paid fallback.
6. Production Worker CPU/performance, hosted authenticated smoke tests and GitHub CI execution remain unverified. Local OpenNext warns about experimental Node Proxy support, Windows support and generated-code nullish-coalescing optimization; build and local preview succeeded. Use Linux CI/WSL for future adapter failures. Keep authenticated refresh as a release gate.
