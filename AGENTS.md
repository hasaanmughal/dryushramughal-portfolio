# AGENTS.md — Doctor Portfolio & Appointment Management

## 1. Mission and permanent constraints
Owner amendment (2026-12-12): guest appointment bookings require email OTP verification before submission. Use Brevo's Free transactional HTTPS API with an owner-verified sender, including the owner's Gmail sender configuration; no domain purchase, Gmail API, SMTP dependency or paid fallback. This supersedes the optional Resend/email-independent guest-booking statements below. Staff walk-ins remain staff-authorized and do not require a visitor OTP. Email disabled, provider failure or exhausted quota must fail closed for new guest bookings. Brevo may rewrite free-address senders to a provider-owned domain; account acceptance and live deliverability must be verified before launch. All existing cost/privacy constraints remain in force. Only the booking verification workstream is authorized; unrelated Phase 5 features are not implied.

Build a low-traffic professional website for one doctor, supporting multiple clinic locations, guest appointment requests and a protected CMS. Target recurring infrastructure cost: PKR 0. Never activate billing or introduce paid services without explicit owner approval. Verify current free-tier limits, commercial-use terms and deployment compatibility before provisioning. Stop and document any cost or privacy blocker. Do not assume free services are suitable for clinical records.

The owner controls visual design. Use accessible, minimal functional placeholders until design instructions arrive. Do not impose a visual theme. Do not invent doctor credentials, reviews or medical claims.

## 2. Architecture
Owner hosting direction (2026-12-12): owner explicitly selected Vercel and requested native Next.js backend-connection instructions using its default .vercel.app domain. Follow docs/VERCEL_SETUP.md for that requested workflow; the older OpenNext/Cloudflare target below remains an available alternative, not permission to silently switch providers. The owner confirmed Hobby/free; its professional-use eligibility and hosted Brevo egress remain unresolved blockers, and no paid upgrade, billing, real-patient activation or plan-policy workaround is authorized. Retain existing Cloudflare files while no code change is needed for native Next deployment.

Use a modular monolith: Next.js App Router + TypeScript, deployed through OpenNext on Cloudflare Workers, with Supabase PostgreSQL, Auth and Storage. Use Next.js Route Handlers for server-side operations; no separate Express server, Redis or microservices. Verify supported Next.js/OpenNext versions and Worker bundle limits before selecting versions. If incompatible, report the blocker rather than silently changing architecture.

| Concern | Implementation |
|---|---|
| Application | Next.js App Router, strict TypeScript |
| Database | Supabase PostgreSQL, SQL migrations |
| Authentication | Supabase Auth, invite-only staff |
| Authorization | Server checks and PostgreSQL RLS |
| Validation | Zod |
| Media | Supabase Storage for public professional assets only |
| Hosting | Cloudflare Workers free tier, OpenNext adapter |
| Spam protection | Cloudflare Turnstile, server-side verification |
| Email | Optional Resend free tier, only if verified sender/domain is already available |
| Maps | Google Maps embed or external directions link, no paid API |
| WhatsApp | Direct wa.me link, no paid messaging API |
| Analytics | Optional Cloudflare Web Analytics, public pages only |
| Testing | Vitest and Playwright, local and CI |
| Source control | GitHub and GitHub Actions within free quotas |

Browser -> Next.js pages / Route Handlers -> Supabase Auth / PostgreSQL / Storage. Public reads expose published content only. Guest writes pass through server validation and abuse controls. Staff mutations require authenticated, authorized sessions. Email is an optional side effect, not a booking dependency.

Use default hosting subdomain and HTTPS. No custom domain purchase. Resend may require a verified domain for arbitrary recipients; if none exists, disable outbound email and provide on-screen booking confirmation and admin dashboard notifications. No paid fallback. Free-tier projects may pause or hit quotas; document recovery and limitations.

## 3. Repository layout
```text
AGENTS.md
README.md
.env.example
src/
  app/
    (public)/
    (admin)/admin/
    api/
  components/
  features/
    appointments/
    availability/
    clinics/
    profile/
    content/
    inquiries/
    auth/
  lib/
    supabase/
    validation/
    security/
    notifications/
  types/
supabase/
  migrations/
  seed.sql
tests/
  unit/
  integration/
  e2e/
docs/
  ARCHITECTURE.md
  PROJECT_STATUS.md
  DECISIONS.md
  API.md
  DEPLOYMENT.md
.github/workflows/
```
Adapt only when justified and record deviations. Keep business logic outside UI and route handlers. Prefer typed domain functions and thin API handlers. Use server components where appropriate. Do not expose privileged modules to client bundles.

## 4. Data model
Use UUID primary keys, foreign keys, timestamptz audit timestamps, explicit constraints and indexes. Store appointment timestamps in UTC; display in configurable clinic timezone (default Asia/Karachi, subject to owner confirmation).

| Table | Purpose |
|---|---|
| staff_profiles | Auth user ID, role (doctor/receptionist), active flag |
| doctor_profile | Biography, professional credentials, public contact details |
| qualifications | Degrees, institutions, dates, ordering |
| experiences | Positions, affiliations, dates |
| services | Published services, duration, optional fee in integer PKR |
| clinics | Address, timezone, contact, map link, active flag |
| availability_rules | Clinic, weekday, local working intervals, slot duration |
| availability_exceptions | Holidays, closures, overrides |
| appointments | Clinic, service, start/end, minimal contact details, status, reference |
| appointment_events | Status changes, staff actor, timestamp |
| articles | Slug, content, publication status, SEO fields |
| publications | Research title, citation, external URL |
| testimonials | Consent and moderation status, public display content |
| inquiries | Minimal contact details and administrative inquiry |
| audit_logs | Staff action metadata, no sensitive payloads |

Appointments: requested -> confirmed/rejected/cancelled; confirmed -> completed/no_show/cancelled. Rescheduling is atomic and records an event. Requested and confirmed appointments reserve capacity. Define a documented expiry policy for stale requests before launch. Prevent overlapping active appointments across all clinics for the same doctor with a PostgreSQL exclusion constraint on time ranges or an equivalent transactional database guarantee. Validate availability and service duration inside the booking transaction; never rely solely on frontend checks. Use idempotency for repeated submissions. Add indexes for appointment dates/status, published content slugs and foreign keys.

Enable RLS on exposed tables. Public users can read published content only; no anonymous access to appointment/contact rows. Restrict staff access by role. Keep service-role credentials server-only and narrowly use them after validation. Test access policies for anonymous, doctor and receptionist roles. Never allow users to self-assign staff roles.

## 5. Functional scope
- Public portfolio content: biography, credentials, experience, services, clinics, publications, articles and approved testimonials.
- Guest booking: choose clinic/service/date/time, view availability, submit minimal contact information, receive reference and confirmation screen. No patient account required.
- Staff dashboard: manage requests, confirm/reject/cancel/reschedule, register walk-ins, view schedules, manage availability and exceptions.
- CMS: CRUD for public content, publication controls, professional image uploads, clinic and fee management.
- Inquiry handling: administrative contact form, staff inbox, spam protection. Do not solicit symptoms or clinical information.
- Optional email notifications behind a feature flag. No paid SMS, WhatsApp API or mandatory email dependency.
- Public SEO: metadata, canonical URLs, sitemap, robots.txt, Physician/MedicalClinic structured data using verified facts. Exclude admin and private pages from indexing; robots.txt is not access control.

## 6. API contracts
Use versioned routes under /api/v1 where practical. Validate inputs with Zod, return consistent error codes and safe messages, and document request/response schemas in docs/API.md.
- GET /clinics, /services, /availability?clinicId=&serviceId=&date=
- POST /appointments — guest booking, Turnstile and idempotency
- POST /inquiries — administrative inquiry, Turnstile
- GET /admin/appointments — authenticated, filtered, paginated
- PATCH /admin/appointments/:id — authorized status changes
- POST /admin/appointments/:id/reschedule — atomic rescheduling
- Staff CRUD routes for clinics, services, availability and CMS resources
Public availability must never expose patient identities. Appointment reference alone must not authorize access or cancellation. If self-service cancellation is added, use high-entropy expiring tokens stored as hashes and avoid leaking them into logs or analytics.

## 7. Security and privacy
Collect only information necessary for scheduling; no diagnoses, prescriptions, medical documents or clinical histories. Even appointment data can be sensitive. Confirm applicable privacy obligations, provider terms, data location and retention policy with owner before real patient use. Use synthetic test data until approved. Implement secure session cookies as supported by the auth framework, origin/CSRF checks for cookie-authenticated mutations, input validation, output escaping, sanitized rich text, security headers and server-side authorization. Use Turnstile plus bounded abuse controls; do not rely on in-memory rate limits across Workers. Limit uploads by MIME type and size; allow only approved public media. No secrets or personal data in Git, logs, analytics, seed files or reports. Use manual encrypted database exports with restricted access and documented restore testing; do not assume automated backups are included in free tier.

## 8. Environment configuration
Provide .env.example with placeholders only. Ignore real environment files, build output and local credentials.
```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
NEXT_PUBLIC_SITE_URL=
EMAIL_ENABLED=false
RESEND_API_KEY=
EMAIL_FROM=
```
Use actual variable names compatible with chosen SDK versions; document changes. Configure production secrets through hosting secret management. Never request secrets in chat or commit them. Validate required variables at startup; optional integrations must degrade gracefully.

## 9. Development roadmap
### Phase 0 — Repository and tooling
Inspect existing files and Git status; preserve owner changes. Initialize only if needed. Add instructions, README, ignore rules, status and decision logs. Scaffold Next.js, TypeScript, linting, formatting, test runner and lockfile. Add CI checks. Establish branch workflow.
### Phase 1 — Architecture and database foundation
Create module boundaries, environment validation, Supabase clients, migrations, constraints, RLS policies, synthetic seed data and initial schema tests. Document API contracts and deployment compatibility. Do not require live credentials to scaffold; mark integration tests blocked when unavailable.
### Phase 2 — Staff authentication and authorization
Invite-only staff setup, login/logout, session handling, protected routes, role checks and authorization tests.
### Phase 3 — Public content and CMS
Implement profile, qualifications, experience, clinics, services, articles, publications, testimonials and media CRUD in separate increments. Add minimal functional public and admin pages.
### Phase 4 — Scheduling and appointments
Availability rules, exceptions, slot generation, booking transaction, conflict handling, idempotency, admin workflows, walk-ins and status history. Test concurrent booking and cross-clinic overlaps.
### Phase 5 — Inquiries and notifications
Contact form, abuse controls, staff inbox, confirmation screen, optional email adapter and failure handling.
### Phase 6 — SEO, security and performance
Metadata, sitemap, structured data, privacy review, access-control regression tests, accessibility and performance checks.
### Phase 7 — Deployment and acceptance
Validate OpenNext build and Worker runtime, configure free services with owner approval, apply migrations, run smoke tests, document backups, recovery and operating limits. Deploy only with authorization. Record outstanding manual steps.

Do not implement future phases without instruction. Frontend design is a separate owner-directed workstream.

## 10. Git strategy — granular, meaningful history
Aim for many independently reviewable commits, not an arbitrary commit quota. Every commit must represent real work. Never create empty commits, manipulate dates, fabricate authors or split changes into unusable fragments. Preserve history; no squash, force push or destructive reset without permission.
- Inspect git status and branch before editing. Never overwrite unrelated changes.
- Use feature branches (e.g. feature/database-foundation); do not switch away from dirty work without resolving safely.
- Commit each coherent schema migration, domain module, endpoint, policy, test suite, documentation update or fix separately when independently valid.
- Run relevant checks before committing. Stage explicit paths; avoid blindly staging secrets or owner changes.
- Use Conventional Commits: feat, fix, test, docs, refactor, chore, ci, perf, build.
- Examples: `chore: initialize Next.js workspace`, `feat(db): add clinic schema`, `feat(db): enforce appointment overlap constraint`, `test(booking): cover concurrent requests`, `docs: document free-tier deployment`.
- Owner standing authorization (2026-12-11): commit each completed, meaningful change and push to https://github.com/hasaanmughal/dryushramughal-portfolio.git without asking again. Configuring this supplied repository as origin and publishing its initial main and feature/foundation branches are authorized. Preserve independently reviewable commits; no empty, artificial or redundant commits. Merging, changing to a different remote, force pushes and rewriting history still require explicit authorization. Contribution graph eligibility depends on GitHub rules, linked author email and qualifying branches. Preserve commits when merging.
- One-time owner approval (2026-12-11): convert the local SHA-1 history to the supplied repository's SHA-256 format and publish it. Preserve every commit, message, author and timestamp; retain a local original-history backup. Hashes necessarily change. This does not authorize unrelated history rewrites.

## 11. Testing and definition of done
For each task, implement validation, appropriate tests and documentation. Run lint, typecheck, relevant tests and build when applicable. Critical tests: overlapping bookings, duplicate requests, invalid slots, timezone boundaries, unauthorized access, RLS, staff roles, unpublished content, spam validation, optional email failure and deployment smoke checks. Never claim tests passed if not executed. Record blocked tests with reasons. Use synthetic fixtures only. No unnecessary load testing against free services.

## 12. Persistent context protocol
At the start of every session, read AGENTS.md, docs/ARCHITECTURE.md, docs/PROJECT_STATUS.md, docs/DECISIONS.md and recent Git history. Treat owner instructions as authoritative; do not silently alter architecture or cost constraints. If requirements conflict, document and seek clarification when necessary.

Maintain PROJECT_STATUS.md with current phase, completed tasks, pending tasks, blockers, last verified checks, commit hashes and next recommended action. Maintain DECISIONS.md with date, context, decision, alternatives and consequences. Maintain ARCHITECTURE.md as the implemented architecture, not speculative plans. Update API.md and DEPLOYMENT.md when contracts or operational procedures change. Commit meaningful documentation changes before ending each session. Never mark incomplete work as complete.

End each session with a concise report: implemented work, commits (hash and subject), checks executed/results, pending work, manual setup, cost/privacy blockers and deviations. Do not claim remote deployment or GitHub updates without verification.
