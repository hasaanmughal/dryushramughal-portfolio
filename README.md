# Doctor Portfolio & Appointment Management

Guest email verification is now mandatory by owner instruction, using Brevo Free rather than optional Resend. See [booking email setup](docs/BOOKING_EMAIL.md) for new migration 006, verified sender/API key setup, free-address sender rewriting, limits and remaining hosted acceptance. No live email or patient booking is enabled by installing this code.

Single-doctor modular monolith. Phases 0–3 provide the foundation, invite-only staff access and public content/CMS. No real patient use or deployment is authorized. Booking remains Phase 4.

Phase 4 is now implemented locally: [scheduling guide](docs/SCHEDULING.md), `/book`, `/admin/appointments` and `/admin/availability`. Booking stays disabled at application and database layers until setup and approval; no real patient use is authorized. This update supersedes the earlier scheduling-paused frontend handoff.

Owner-selected 24h unconfirmed expiry is implemented and migrations 004/005 are owner-confirmed applied. Optional independent-connection checks use `npm run test:scheduling:postgres -- --synthetic` with existing PostgreSQL binaries in an isolated temporary local cluster; hosted permission-only checks use `npm run test:scheduling:permissions`. Neither command enables patient booking. See the scheduling guide before running manual checks.

Read [AGENTS.md](AGENTS.md) before changes and [project status](docs/PROJECT_STATUS.md) before resuming.

The owner-directed responsive frontend is documented in [FRONTEND.md](docs/FRONTEND.md), including its approved colours, font/photo prerequisites and public pages. On 2026-12-12 the owner lifted the Git hold and requested committing the completed frontend and Phase 4 work before hosted migration. Normal standing push authorization resumes; migration application, booking activation and deployment remain separate.

Doctors manage profile, qualifications, experience, clinics, services/fees, articles, publications, testimonials and public professional images at `/admin/content` and `/admin/media`. Public pages display eligible published entries only. Read the [CMS guide](docs/CMS.md) for migration status, editing, media restrictions and manual verification. Visual design remains deliberately unfinished.

## Local workflow

Node.js 24 LTS and npm are required. On Windows use `npm.cmd` if PowerShell blocks npm.ps1.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run build:worker
npm run check:worker-size
```

Copy `.env.example` to `.env.local` only when integrations are needed. Never commit credentials. The placeholder builds without credentials; integrated execution requires validated configuration.

Staff pages: `/admin/login`, `/admin/accept-invite` and protected `/admin`. Staff login requires only the Supabase URL/publishable key and exact site origin. Public signup is unavailable. Trusted operator invitations use `npm run staff:invite` with a local service-role key; see [staff setup and security](docs/AUTH.md) before running it. No automatic invitation email or paid sender is required.

Use feature branches and independently useful Conventional Commits. Commit each completed meaningful change, stage explicit paths and push to the configured origin, https://github.com/hasaanmughal/dryushramughal-portfolio.git, under the owner's standing authorization. Preserve all history without squashing. Merging, force pushes, history rewrites and deployment still require separate authorization.

See [architecture](docs/ARCHITECTURE.md), [decisions](docs/DECISIONS.md), [API scope](docs/API.md) and [deployment](docs/DEPLOYMENT.md).

For the new empty hosted project, follow [Supabase SQL Editor setup](docs/SUPABASE_SETUP.md). Apply the existing migrations once, then run `supabase/verify.sql`; do not seed the hosted database or assume it is configured before those results are confirmed.

Database tests execute migrations in embedded PostgreSQL with synthetic roles. They do not replace hosted Supabase or multi-connection concurrency checks. Browser tests require a production build first; Windows sandboxed environments may require process-control permission to stop the local test server. Worker preview and size checks are local only, with no deployment script configured.
