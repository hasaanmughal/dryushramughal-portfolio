# Decisions

## 2026-12-11 — Scope and source control

Context: local folder contained only owner-supplied AGENTS.md; remote inspection returned no refs.
Decision: retain the instruction file unchanged and initialize feature/foundation locally using existing Git identity. Do not configure or push a remote.
Alternative: clone into the existing folder; rejected because the folder already contains the authoritative instructions and the remote is empty.
Consequence: all history remains local pending explicit push authorization. Implement Phases 0–1 only; do not build authentication, CMS or booking workflows.
