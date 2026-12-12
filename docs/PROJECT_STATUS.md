# Case studies navigation - 2026-12-12

Added Case Studies linking to /case-studies in the shared desktop/mobile navbar, retaining current-page indication and mobile-menu close behavior. Other navigation destinations unchanged. Existing compact-menu styles now apply through 1000px so the extra link does not crowd tablet navigation; hero/mobile content breakpoints unchanged. Targeted lint, formatting and whitespace checks passed; no new tests/full build for this link addition. Untracked certificates remain untouched.

# Approved public image-only case studies - 2026-12-12

Owner explicitly confirmed permission (including patient consent where required) and removal of identifying details for all 27 photos. Published the exact approved collection as source-managed public assets and typed metadata: four groups, original order, empty descriptions. Public /case-studies now has grouped galleries, in-page navigation and a native accessible full-size viewer (keyboard arrows, Escape, focus handling); homepage includes four linked preview cards. Private originals/import HTML remain ignored. Existing local draft route remains production-disabled; Supabase, CMS and research publication contracts unchanged. Future images need separate clearance. Certificate files remain untouched. Typecheck, targeted lint, formatting/whitespace and isolated offline production build passed. Focused browser regression passed in 1.7s: 4 groups/27 photos, absent descriptions, actual image load, next/arrow navigation, Escape/focus restoration, mobile overflow and homepage previews. All 27 public copies match approved originals by SHA-256. No full suite, native Safari, live provider or deployed URL checks claimed. Existing browser-runner shutdown hang is stopped separately after passed assertions.

# Case-study HTML integration - 2026-12-12

Reviewed owner-added index.html: identical to the private draft HTML and matches all 27 existing JPEGs/order in four manifest groups (6/6/7/8). Continued existing local-preview implementation in /case-studies and its guarded image route; no description or clinical interpretation added. Root import HTML and .case-study-drafts are excluded from Git and Vercel uploads. Added CASE_STUDIES guide and five synthetic gate/path regressions (passed). Public deployment intentionally retains the unpublished case-study state pending recorded clearance; no clinical image files are committed or uploaded. Source-only draft UI/loader/route and ignore rules are in scope for this commit; certificate files remain untouched. Typecheck, targeted ESLint, formatting/whitespace and isolated offline production build passed. No new browser/live clinical-image acceptance or Worker build claimed. Navbar 8722294 push confirmed.

# Navbar name homepage navigation - 2026-12-12

Confirmed Dr Yushra wordmark links to /. Added explicit scroll-to-top when clicked from the homepage, closes mobile menu, and respects reduced-motion preference. Next page navigation retains scroll handling. Targeted ESLint, formatting and whitespace checks passed; no full build/new tests for this small navigation adjustment. Separate ongoing case-study work is preserved and excluded from this commit.

# Full tab name and about-photo favicon - 2026-12-12

Owner revised tab title to Dr Yushra Mughal and requested thepersonbehindthecare img as favicon. Updated root metadata title and both icon links to the existing updated JPG, with correct MIME type and versioned URL. Existing hero and on-page names unchanged. Referenced asset exists; whitespace check passed. No new tests/build/typecheck for metadata-only copy/asset reference change. Owner certificate files remain untracked and untouched.

# Case study intake - 2026-12-12

Staged four image-only case study drafts with the originals grouped by source message. The drafts now appear in the site's Educational case studies section in the loopback preview at `http://127.0.0.1:4312/case-studies`. Edit descriptions in the local `.case-study-drafts/manifest.json` after the owner supplies them. Descriptions, de-identification review, and clearance for public use are pending. The draft folder is excluded from Git and Vercel uploads and sits outside the Next.js public assets directory.

Start the preview from the project folder in PowerShell.

```powershell
$env:LOCAL_CASE_STUDY_DRAFTS = (Resolve-Path -LiteralPath '.case-study-drafts').Path
$env:APP_BUILD_DIR = '.next-validation'
npm run dev -- --webpack --hostname 127.0.0.1 --port 4312
```

Validated all 27 original JPEGs against attachment counts, filenames, byte sizes, and JPEG signatures. The local page rendered four galleries, and all 27 image URLs returned JPEGs with caching disabled. Cross-site and missing image requests returned 404. A local production build showed the public empty state and returned 404 for draft image requests with the preview setting present. Targeted lint and formatting, TypeScript, and all 141 Vitest tests passed.

# Browser tab title - 2026-12-12

Owner requested browser tab title Dr Yushra. Updated root Next metadata title; favicon and other metadata remain unchanged. Reviewed route metadata declarations and whitespace; no tests/build/typecheck for this static copy change. Untracked certificate images preserved and excluded.

# Public phone update - 2026-12-12

Owner replaced the shared public phone with 03354477844 and international tel target +923354477844. About/contact/booking sections consume this centralized personalization value when no published CMS phone overrides it. No database mutation, OTP sender change or prototype update. Verified former number absent from src and whitespace clean; no tests/build/typecheck for this simple copy edit. Owner certificate files remain untracked and untouched.

# Hero photo favicon - 2026-12-12

Owner requested hero image as favicon. Root Next metadata now points icon/shortcut links to the existing hero PNG with a versioned URL, applying across public/admin pages. Original image reused without alteration, duplication or AI generation. Portrait source remains full resolution; browsers render it at tab-icon size. New untracked certificate/other supplied photos are preserved and excluded. Targeted lint, formatting and whitespace checks passed; no new tests/full build for metadata-only update.

# Professional summary emphasis - 2026-12-12

Bolded owner-selected PPSC-appointed Dental Surgeon (BS-17) and specialization in Prosthodontics phrases in homepage About Dr Yushra and About-page introduction using semantic strong elements and escaped React text. Wording and developing-specialization status retained. Other CMS content unaffected. New untracked certificate images are owner work and excluded from this commit. Targeted lint, formatting and whitespace checks passed; no new tests/full build for this typography change.

# Owner-supplied professional profile copy - 2026-12-12

Added Dr Yushra public introduction, biography, qualifications (FCPS-II explicitly In Training, Prosthodontics), experience, commitment, Lahore location and contact details supplied by owner. Central personalization module supplies empty-CMS fallbacks; published CMS biography/contact/qualification/experience records still take precedence. About page uses supplied headings and about photo; homepage summary and contact/booking contact fallbacks use the same public details. Phone displays local format and links internationally. No invented dates, completed fellowship claim, database writes, Brevo sender change or prototype modification. Static owner copy is intentionally independent of CMS publish/unpublish; remove/update it in personalization.ts to withdraw those fallbacks. Typecheck, targeted ESLint, formatting and whitespace checks passed. No new tests, full build, hosted mutation or deployment verification for this public copy update.

# Updated booking photo ? 2026-12-12

Owner replaced booking-section JPG and explicitly requested no typechecks. Inspected updated asset (960x799), adjusted intrinsic height and versioned image URL to refresh cached copies. Existing placement, alt text and crop retained. No typecheck, tests or build run for this asset replacement; no database, API or prototype changes.

# Booking-section photo ? 2026-12-12

Owner supplied public/images/bookappointment section img.jpg. Inspected and measured 960x1280; connected it beside the homepage booking form with descriptive alt text, explicit dimensions, existing responsive rounded frame and photo-specific crop positioning to retain the doctor in narrow/landscape frames. No image modification, API/booking behavior, database or prototype changes. Typecheck, targeted lint, formatting and whitespace checks passed; no new tests/full build for the image substitution.

# Updated about photo ? 2026-12-12

Owner replaced the about-section JPG. Inspected the updated asset and measured 960x966; adjusted its intrinsic height and versioned the image URL to avoid a stale browser copy. Existing responsive frame and alt text retained. No image manipulation, prototype change or database operation. Focused lint, formatting and whitespace checks passed; no new tests/full build for this asset replacement.

# About-section photo ? 2026-12-12

Owner supplied public/images/thepersonbehindthecare img.jpg for the homepage The person behind the care section. Replaced that section placeholder with the supplied photo using existing responsive rounded portrait styling, explicit dimensions and descriptive alt text. Hero, other CMS/profile media and reusable prototype unchanged. No medical claims or database mutation added. Focused typecheck, lint, formatting and whitespace checks passed; no full build or new tests for this static image substitution. Previous 0a8591b push confirmed.

# Mobile caption and navbar cleanup ? 2026-12-12

Owner requested hiding the hero caption on mobile and removing the navbar brand plus icon. Hero caption is hidden at the existing <=760px breakpoint (desktop caption retained); removed brand-cross markup and unused styles. Mobile menu toggle remains functional. No API, database, assets, animation or prototype changes. Focused typecheck, lint, formatting and whitespace checks passed; no new tests/full build for these small reversible presentation changes.

# Larger hero and typing reveal ? 2026-12-12

Owner requested larger hero type with left-to-right typing. Increased container-relative font size from 15cqi to 16cqi with tighter tracking to retain one-line fit. Added a one-shot 1.6s stepped clip-path reveal after 0.2s; heading has its complete accessible name from initial render and reserves layout space. No JavaScript timers, looping or dependency. Animation runs only for no-preference motion settings, leaving reduced-motion users with full immediate text. Prototype unchanged. Validation: isolated offline production build/type compilation, targeted lint, formatting and whitespace checks passed. Focused browser regression passed (4.7s): animation present/completes fully revealed, no heading/page overflow at laptop widths and 390px, booking anchor behavior and reduced-motion immediate full heading. First animation assertion was adjusted for Chromium computed clip-path serialization; no runtime failure. Existing runner shutdown hang stopped separately after passed assertions. No live sends, database mutation, deployment verification, full suite or native Safari/FPS claim.

# Hero sizing refinement ? 2026-12-12

Owner requested a full-width heading and larger portrait. Hero heading now scales to its actual container width (15cqi, viewport fallback) and stays on one line instead of stopping at the previous desktop size cap. Dedicated portrait class enlarges the supplied image with responsive dimensions and modest image scaling to compensate for its transparent padding. Mobile has separate sizing; existing reduced-motion handling applies. No asset alteration, schema, API or setup changes. Typecheck, targeted ESLint, formatting/whitespace and isolated offline production build passed. Focused browser assertions passed at 1280/1440/1512px and 390px for single-line title bounds, viewport/panel overflow, Book navigation and reduced motion. Initial mobile check exposed portrait intrinsic-width overflow; constrained portrait grid items to available width and reran successfully. Assertions passed in 3.4s; runner shutdown stopped separately after results due to its existing hang. No Safari/native-Mac or FPS claim.

# Dr Yushra hero personalization ? 2026-12-12

Owner supplied public/images/hero img.png in the main client workspace and specified the exact heading Meet Dr Yushra. Hero now uses that local image with descriptive alt text and priority loading; header/footer name fallback is Dr Yushra when no published CMS name exists. Other profile/CMS photos and claims remain unchanged; no database mutation. Reusable Desktop prototype is deliberately unchanged. Updated existing homepage expectation. Typecheck, targeted ESLint, formatting and whitespace checks passed; no full build or live service test needed for this presentation update.

# Reusable prototype export ? 2026-12-12

Owner requested an independent reusable desktop copy for future client personalization. Created Desktop/doctor/clinic prototype (Windows treats slash as a directory separator), from tracked files at c5e7f30. New copy has fresh AGENTS, README, PROTOTYPE_GUIDE, status/decision/deployment/setup docs and commented GitHub skeleton plus environment checklist. It inherits no source remote/history, provider accounts, approvals, credentials, staff invite links, dependencies, builds or database rows. Booking/email template flags remain false. All nine migrations and application/tests are retained. Source application remains unchanged.

Verification: 218 exported files; all 172 application/test/asset/SQL files byte-identical; nine migrations; package/lock/TypeScript JSON parsed; four new guide links resolved; known original-client identifiers absent; forbidden credential/generated/Git paths absent. No install, new-client build, migrations, live service tests or deployment performed. Future new client must configure independent resources and revalidate current free-tier/commercial/privacy/retention/egress requirements. See the exported PROTOTYPE_GUIDE.md for the next-session read order and module map. Previous c5e7f30 push was confirmed successful.

# Quick laptop layout review ? 2026-12-12

Checked Chromium at 1280x800, 1440x900 and 1512x982 using the isolated offline production artifact. Regression initially caught repeated Book navigation failing to bring the heading into view. Changed header Book and homepage hero CTA to native fragment anchors, retaining Next routing for ordinary pages; repeated clicks now scroll reliably. Focused browser assertions pass for page/panel overflow, navigation bounds, visible booking heading after clicks and reduced-motion scroll/transition suppression. No mail/appointments or provider changes.

WebKit is not installed on this Windows machine; no Safari/macOS performance or frame-rate claim. Existing latest timezone simplification is included in this production build. Build/type compilation passed; targeted lint/whitespace checks follow before commit. Browser assertions completed in 3 seconds; existing local runner shutdown can hang and is stopped after results, separately from assertion success. No full suite or Worker build was run.

# Appointment form simplification ? 2026-12-12

Removed the first display-timezone selector at the owner request. Shared guest/walk-in slot picker and booking receipt now consistently use the selected clinic timezone; UTC API payloads, clinic-local dates, validation and booking security remain unchanged. No migration or environment changes required. Prior homepage commits 0baf110 and 2e9ff4a were confirmed pushed. Validation: typecheck, targeted ESLint, formatting and whitespace checks passed. No new tests or full build for this small control removal; no live emails or appointments were created.

# Homepage booking placement ? 2026-12-12

Owner requested booking on the homepage immediately above consultation fees. Added responsive two-column portrait/contact and booking section; narrow screens stack, form fields stay one column within the panel, and OTP controls retain explicit spacing. Public phone/email come only from published profile data; no invented hours, photo, credentials or message/clinical-information field. Header/hero/footer links use /#book and /book redirects there. Existing guest APIs, verification, staff workflows, database and environment gates are unchanged. Brevo hosted delivery remains unverified after the owner reported a blocked outbound IP; this UI change does not resolve that operational issue.

Validation: typecheck and targeted ESLint passed; native Next production build passed. Initial offline browser startup failed because it used an artifact built with local public environment values; rebuilt with the existing offline wrapper and the focused scheduling browser regression passed (redirect, section order, disabled form/API and protected staff routes). No mail or booking submissions are used for the UI check. Implementation commit: 0baf110 ? feat(ui): embed appointment booking above homepage fees. Updated architecture/status documentation in a separate handoff commit. No migration, paid resource or production-provider configuration change. Vercel must build the new branch tip before the live layout changes.

# Project status

Vercel setup guidance (2026-12-12): owner reaffirmed Vercel, no owned domain, and requested step-by-step backend connection after creating/importing a project. Screenshot shows main; complete app remains feature/public-content-cms. Added VERCEL_SETUP.md with native Next/Node24 build settings, existing Supabase reuse (skip optional Add integration), environment scopes/stable origin and exact Auth redirect, already-applied migrations, initial disabled flags/database-gate SQL, fixture unpublishing, deferred integration secrets/Turnstile and Brevo egress blocker. Updated AGENTS hosting direction to preserve this explicit preference without silently switching or authorizing paid resources. Hobby eligibility is still unresolved; public setup guidance is not a claim of compliant professional launch, privacy approval or live OTP/bookings. No connector is available and no agent-side Vercel project/config/deploy operation occurred; only documentation changed. No secrets or actual IPs added. Next: owner configures correct branch and disabled backend connection, then shares only the generated public URL/build result for smoke checks. Prior hosting-assessment commit 987ad08 was confirmed pushed.

## Deployment request — Vercel Hobby eligibility blocker

2026-12-12. Owner requested deploying now through Vercel, then confirmed Hobby/free. Verified current Vercel terms limit Hobby to personal/non-commercial use; professional doctor-services/appointments launch is not presumed eligible. Under AGENTS section1's PKR0/no-billing/stop-on-cost-blocker rule, Vercel provisioning is paused pending owner hosting resolution. No Vercel connector is available. Agent made no hosting account/project, configuration, secret, billing, merge or deployment changes. Existing Cloudflare/OpenNext target remains implemented; no silent host switch. Native Vercel Next/Node24 settings, current feature branch and public-preview disabled flags are prepared in DEPLOYMENT.md. Latest navbar commit 53c4e1f was confirmed pushed. Current local/database synthetic-test switches are still enabled, not public-production-ready; disable before any approved public rollout and unpublish fixture clinic/service. Privacy/provider/retention/backup, hosted full-booking/runtime and production Brevo egress acceptance remain unresolved. No new tests/build run was necessary for this documentation-only assessment. Next: owner chooses an eligible hosting approach within budget; do not claim a deployed URL or real-patient readiness.

Navbar update (2026-12-12): owner requested replacing Blog with Book. Shared desktop/mobile header link now reads Book and routes to /book, retaining existing active-page and menu-close behavior. Blog content/footer routes remain available. This is a single navigation-label/destination change; no schema or API change. OTP presentation commits through 1145248 were confirmed pushed. Targeted lint/format/whitespace checks passed; no new test or full build is needed for this reversible link edit.

## Latest OTP presentation fix

2026-12-12. Owner reports OTP successfully verified, then requested fixing crowded/overlapping verification controls and formatting the email. This is owner-reported delivery/verification success, not agent-observed booking creation. Added a labelled verification card with consistent margins/gaps, email field/notes/actions separation, code and verify button side-by-side with a 12px gap, and single-column full-width actions below 600px. Added Required/Verified badge controlled by the parent's proof state so rejected/expired proofs clear success styling. No expiry/attempt/abuse policy changes.

New pure booking-code template supplies HTML plus text alternatives in the supplied teal/ice palette, a prominent six-digit block, ten-minute expiry and explicit non-confirmation/security notes. HTML uses inline styles/presentation tables and no remote fonts/images/tracking; only six-digit code input is accepted. Recipient/visit details are not added. Four focused adapter/template checks passed; final typecheck, lint, formatting and whitespace checks passed. A fresh production/Worker build was not repeated for these presentation changes; previous results are historical. Native browser previews of synthetic layout/code showed separated controls and the formatted email; no live message was sent. Narrow-screen rule is implemented, but a separate narrow viewport/client-inbox rendering is not claimed. Synthetic preview artifacts are ignored under .open-next/previews. No migration, provider setting, API contract, dependency or hosting change.

Files: verification component and parent form, shared CSS, new template and Brevo adapter, template/adapter tests and architecture/email/status docs. Pending: owner views refreshed /book and the next requested email; actual post-format Gmail/other-client rendering and full hosted booking acceptance remain separate. Synthetic test gates stay temporarily enabled as previously approved; no patient launch/deployment is authorized. Commits: 74333ab — fix(ui): separate booking email verification controls; 11e7700 — feat(email): format verification messages as HTML and text. Documentation handoff follows these commits.

Brevo authorization passed (2026-12-12): after owner authorized the single IPv6 that matched Brevo's reported blocked source (address not recorded), the empty send-validation POST returned HTTP400/missing_parameter. This is expected for a payload with no sender/recipient/message and shows the prior key-not-found, permission and IP rejections are no longer occurring. No email was sent. Next restart the local dev server to ensure the saved key is loaded, request one code to an owner-controlled mailbox, verify actual inbox/spam delivery and finish the scoped synthetic booking. Sender acceptance, actual delivery and hosted booking success are not yet claimed. Keep provider IP protection enabled; production Worker egress compatibility remains a deployment gate.

Brevo IP approval follow-up (2026-12-12): after owner changed Transactional email permission, the empty send-validation request now returns HTTP401/unauthorized classified as unrecognized IP, not key-not-found or permission denial. No recipient/message was supplied and nothing was sent. Owner must review/authorize the local development connection through Brevo Authorized IPs or its security email; do not disable IP protection or broadly approve unknown addresses. Actual inbox delivery and account/sender activation remain unverified. Cloudflare Worker production egress/IP authorization compatibility is an unresolved deployment gate; do not assume a fixed free egress address or purchase infrastructure. No source changes/test rerun required. Prior 679e769 diagnosis was confirmed pushed.

Brevo permission follow-up (2026-12-12): replacement saved key now produces HTTP403 permission_denied rather than key-not-found on account/sender probes. An intentionally empty send-endpoint POST (no recipient/message) also returned 403 permission_denied, confirming the send path is blocked before payload validation; no email was sent. Official Brevo docs say Restricted → Transactional email supports only None/Read/All and All is required for sending, including additional template/log management rights. Owner must set that resource level while keeping the overall key Restricted and unrelated resources None; no full-account grant or IP-security disablement is needed. Account/sender read probes may remain denied even when sending is correctly authorized, so use the empty validation probe for subsequent checks. No code change/test rerun was required. Prior 20cdb39 documentation was confirmed pushed.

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
