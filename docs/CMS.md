# Public content and CMS

Phase 3 uses minimal functional forms; visual design remains owner-directed. Sign in as an active doctor at `/admin/login`, open `/admin/content`, and create the doctor profile before its qualifications or experience. Receptionists cannot use CMS APIs, even when they know the URLs.

Eight content areas support create, read, full update and delete: profile, qualifications, experiences, clinics, services, articles, publications and testimonials. Entries start unpublished. Clinics require active and published flags; qualifications/experience require a published parent profile. Articles require a publication timestamp and remain hidden until it arrives. Testimonials require consent and approved moderation before publication. Enter verified public facts only. Deleting the profile cascades to its qualifications and experience; the form warns before deletion. Referenced clinics/services may be protected by foreign keys.

Services store duration in whole minutes (5–480) and optional whole PKR fees. Zero is a valid fee; empty hides the fee. Clinic timezone is an IANA name, default Asia/Karachi. Article publication time is entered in the operator browser's timezone and submitted as an offset ISO timestamp. Availability and booking remain Phase 4.

Public pages are `/`, `/portfolio/{resource}` and `/articles/{slug}`. Reads always use an anonymous client and RLS, including for signed-in doctors browsing public pages. Lists use bounded pagination and no-store fetching. Plain text is escaped by React; HTML is displayed as text. No rich HTML editor or HTML rendering is enabled. Search metadata fields can be maintained now; SEO integration remains Phase 6.

## Images

`/admin/media` lists, uploads and deletes approved public professional images. The `professional-assets` bucket is public immediately, independently of profile publication. Never upload patient images, medical documents or private consent evidence. The operator must confirm public professional use. JPEG, PNG and WebP only, at most 5 MiB. The application checks MIME and basic file signatures, gives each object a random UUID filename, and disallows overwrite. It does not fully decode, malware-scan or strip EXIF metadata; prepare and review safe images before upload. SVG and arbitrary documents are rejected.

The profile photo selector lists the latest 50 images and retains an older current selection. The media library itself supports pagination. An image referenced by the profile cannot be deleted through the application until detached. This usage check and Storage deletion are separate requests, so simultaneous profile edits can still leave a broken reference; repair by clearing/replacing the photo. Storage and database audit writes are also not one transaction: failed upload auditing attempts cleanup and reports cleanup failures; failed deletion auditing reports that removal already happened. Public caches/downloaded copies cannot be recalled by deletion.

## Security and schema

Routes delegate to server-only domain/repository functions. Staff mutations use the current user's Supabase session, doctor authorization, exact-Origin checks, strict Zod validation and database RLS. Service-role credentials are not used by CMS web requests. Create/update bodies are bounded to 512 KiB; deletion bodies to 8 KiB; multipart requests to 5 MiB plus 16 KiB overhead. Update/delete require the last `updated_at` value to prevent overwriting stale edits (409 means reload).

`202612120002_cms_audit.sql` adds transactional metadata-only audit triggers for all eight content tables and a schema readiness RPC. `202612120003_professional_media.sql` adds the capped public bucket, doctor-only object policies and the media audit RPC. The owner confirmed both applied once through SQL Editor on 2026-12-12. Never rerun old migrations or reset the project. Manual SQL execution still requires migration-ledger reconciliation before future CLI pushes.

`npm run db:types` regenerates application table/function types from migrations executed in disposable embedded PostgreSQL. Auth/Storage catalog stubs are test scaffolding, not provider implementations. Relationships are not generated; current queries do not use SDK joins. `npm run db:check:hosted` validates generated content column selections with anonymous zero-row PostgREST queries. All eight passed. This approach avoids requiring a management token; it is not a full hosted-schema diff. Reconcile drift before deployment.

## Verification

Local tests cover input bounds, fee zero, date/timezone/URL validation, safe rendering, role/Origin denial, API envelopes, stale-edit errors, real SQL publication policies, audit triggers and Storage policies using synthetic provider catalog stubs.

`npm run test:cms:hosted -- --synthetic` is an explicitly opted-in manual acceptance script against the running local app and configured hosted project. It creates disposable staff and draft content, checks public eligibility and real Storage, then removes only its tracked fixtures. Do not run routinely or in CI. The 2026-12-12 run passed 30 checks; two created accounts and all eight created content records were cleaned up, with media removed. Audit metadata intentionally remains append-only; deleted fixture actors become null. The real doctor account and existing content are untouched.

For offline browser checks with a local credential file present, use `APP_BUILD_DIR=.next-validation` with `node scripts/test-offline.mjs --build`, then `E2E_BASE_URL=http://127.0.0.1:3100 node scripts/test-offline.mjs` in the same environment. In PowerShell assign the two nonempty variables with `$env:...`; the script passes explicitly empty integration keys to child processes. Assigning an empty PowerShell environment variable removes it and would let Next load `.env.local` instead. The isolated output avoids replacing the owner's development output.

Live browser form acceptance is opt-in: `RUN_LIVE_CMS=true`, `E2E_BASE_URL=http://localhost:3000`, then `node --env-file=.env.local node_modules/@playwright/test/cli.js test tests/e2e/cms-live.spec.ts`. It uses a disposable account/draft service and API login so credentials never enter browser screenshots. See PROJECT_STATUS for the actual last result; a scripted API pass alone does not establish browser form acceptance.

No application deployment, paid integration, booking, inquiry collection or patient-use approval is included. Region, retention, privacy, backups and deployed Worker session acceptance remain launch gates.
