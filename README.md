# Doctor Portfolio & Appointment Management

Single-doctor modular monolith. Development is limited to Phases 0 and 1; no real patient use or deployment is authorized.

Read [AGENTS.md](AGENTS.md) before changes and [project status](docs/PROJECT_STATUS.md) before resuming.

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

Use feature branches and independently useful Conventional Commits. Commit each completed meaningful change, stage explicit paths and push to the configured origin, https://github.com/hasaanmughal/dryushramughal-portfolio.git, under the owner's standing authorization. Preserve all history without squashing. Merging, force pushes, history rewrites and deployment still require separate authorization.

See [architecture](docs/ARCHITECTURE.md), [decisions](docs/DECISIONS.md), [API scope](docs/API.md) and [deployment](docs/DEPLOYMENT.md).

Database tests execute migrations in embedded PostgreSQL with synthetic roles. They do not replace hosted Supabase or multi-connection concurrency checks. Browser tests require a production build first; Windows sandboxed environments may require process-control permission to stop the local test server. Worker preview and size checks are local only, with no deployment script configured.
