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
```

Copy `.env.example` to `.env.local` only when integrations are needed. Never commit credentials. The placeholder builds without credentials; integrated execution requires validated configuration.

Use feature branches and independently useful Conventional Commits. Stage explicit paths. Do not push, merge or configure deployment without owner authorization. No remote is configured yet; the supplied empty repository is https://github.com/hasaanmughal/dryushramughal-portfolio.git.

See [architecture](docs/ARCHITECTURE.md), [decisions](docs/DECISIONS.md), [API scope](docs/API.md) and [deployment](docs/DEPLOYMENT.md).
