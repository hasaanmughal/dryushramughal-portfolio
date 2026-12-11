# Implemented architecture

Phase 0–1 foundation, verified 2026-12-11. Authoritative constraints are in AGENTS.md. No hosted infrastructure is provisioned.

Next.js 16 App Router with strict TypeScript is the sole application/server. The public root is an unstyled, non-indexed development placeholder; admin and API directories have no routes. OpenNext builds the Node runtime for Cloudflare Workers (`nodejs_compat`); a static ASSETS binding is the only configured binding. There is no separate server, cache service or paid integration.

Feature boundaries live in src/features/{appointments,availability,clinics,profile,content,inquiries,auth}; they contain no later-phase workflows. src/lib/validation validates configuration with Zod and emits field names only on failure. src/instrumentation.ts checks configuration at startup when an integration is configured. A completely unconfigured placeholder can build/run offline; public/service client factories always validate before connection. Email defaults off and requires key/sender configuration when enabled.

Supabase public-read and privileged factories are server-only, disable session persistence and do not connect during import. The privileged client bypasses RLS and is unused by any route. Session-cookie/SSR clients and server authorization are Phase 2. Database SDK calls are not yet typed against generated Supabase schema; generating those types after a local/hosted Supabase migration is required before feature data access. No browser client or secrets are bundled into public components.

## Database

Three transactional SQL migrations create 15 UUID-keyed tables with audit timestamps, foreign keys, checks and indexes. Staff IDs reference auth.users; profile singleton is constrained to one doctor. Clinic timezone names are validated against PostgreSQL timezone data. Times are timestamptz; clinic schedules are local times with a default Asia/Karachi timezone pending owner confirmation.

- Content: staff_profiles, doctor_profile, qualifications, experiences, services, clinics, articles, publications, testimonials.
- Scheduling/administration: availability_rules, availability_exceptions, appointments, appointment_events, inquiries, audit_logs.
- A GiST exclusion over half-open UTC ranges reserves requested/confirmed capacity globally across clinics for the single doctor. No extension is needed for range-only exclusion. Unique idempotency keys and request hashes support a future transactional submission API; full retry semantics are not implemented yet.
- RLS is enabled and anonymous/authenticated privileges revoked in each table-creation migration. The final policy migration permits public reads of published, eligible content and active clinics only; child credentials/experience also require a published parent. Published testimonials require consent and approval. Scheduled articles are hidden until their publication timestamp.
- A private security-definer role lookup uses auth.uid(), an empty search path and an active staff record. Doctors manage public content and read audit metadata. Receptionists read schedules/appointments/inquiries but cannot manage CMS or audit logs. All users can read only their own staff record; none can self-assign roles. Anonymous users have no appointment/contact/scheduling access.
- Appointments, availability, events, inquiries and audits have no staff write privileges yet. Phase 4–5 must add validated transactional functions, transition/event rules, rescheduling, duration and availability validation and bounded abuse controls before enabling writes. No booking endpoint or RPC exists in this foundation.
- Audit metadata has allowlisted action/resource fields, not an unrestricted sensitive payload. Content is plain text in the foundation; rich-text handling, public media bucket/policies and uploads are deferred to Phase 3.

## Verification boundaries

Vitest runs environment checks and executes actual PostgreSQL migrations/constraints/RLS in embedded PGlite with synthetic Supabase Auth/role stubs. This verifies PostgreSQL behavior but does not verify hosted Auth, PostgREST, Storage or independent concurrent transactions. No service credentials are needed. Playwright verifies the placeholder using a local Next production server after build. CI runs these checks and OpenNext build/size checks on Linux; it does not deploy.

Future flow remains Browser → Next.js pages/Route Handlers → Supabase Auth/PostgreSQL/Storage. Public reads and validated guest writes are separate from staff session authorization. These routes are reserved in API.md and are not implemented. Email remains an optional side effect, never a scheduling dependency.
