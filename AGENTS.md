# Agent Instructions (`typescript-context-factory`)

Follow these guardrails on every turn in this repository.

## 1. Intent Classification Gate (Check Before Editing Any File)

Classify the user's message **before** modifying any file, switching branches, or creating commits:

| User Intent                                                                   | Required Agent Behavior                                                                                                                                                                |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Q&A, Discussion, or Goal Alignment** (questions, tradeoffs, feedback)    | **Strictly read-only.** Do not edit files or touch Git state. Answer concisely, align on options, and ask whether to start `/context` when ready.                                      |
| **2. Features, Behavior, Architecture, Skills, Rules, or Multi-File Edits**   | **Mandatory `/context` entry.** Never edit `main` directly or skip documentation. If `/context` was not invoked, pause and start [`/context`](./skills/productivity/context/SKILL.md). |
| **3. Trivial Fix or Explicit Override** (typo, 1-line tweak, explicit bypass) | Allowed directly **only** when explicitly requested or confirmed by the user—never inferred from ambiguous remarks. Escalate to `/context` if scope expands.                           |

## 2. Delivery Workflow & Guardrails

```text
Pre-Plan (Interactive ⏸):  /context ──► /grill-with-docs ⏸ ──► /adr ⏸ ──► /context (ready ⏸) ──► /plan ⏸
Post-Plan (Autonomous):    /execute (Phase 01 → N) ──► /test ──► /review ──► /ship (docs + commit + push + PR)
```

- **Pre-Plan (`⏸` stop-and-wait):** Never fabricate user decisions or skip `/grill-with-docs` silently. Do not write production code before `CONTEXT.md` is `status: ready` and `TASK.md` is explicitly approved on an isolated `<type>/<NNN>-<slug>` branch.
- **Mechanical gates & auto-scripts (mandatory — run automatically by the agent):** Run `node scripts/check-gates.ts --gate <pre-plan|pre-execute|pre-ship>`, `node scripts/resolve-context.ts --layers <csv>` / `--files <csv>` (or `--diff <base>`), `node scripts/sync-indexes.ts` after rule/doc/index edits, and `node scripts/archive-context.ts --context <CONTEXT.md> --status shipped` during `/ship`—do not push routine maintenance CLI work onto the user. Read matched rules before planning or editing TypeScript code rather than scanning unrelated rules.
- **Git & hygiene:** Follow [`rules/global/git-commit.md`](./rules/global/git-commit.md) for all commit subjects and PR titles. Never push to `main`/`master`, never force-push, never use `--no-verify`, and never commit secrets or `.env` files.

## 3. Repository Map & Verification

- **Overview & Guides:** [`README.md`](./README.md) · [`docs/guide/README.md`](./docs/guide/README.md) · [`docs/guide/workflow-guide.md`](./docs/guide/workflow-guide.md)
- **Live State:** [`docs/context/CONTEXT-MAP.md`](./docs/context/CONTEXT-MAP.md) · [`docs/tasks/README.md`](./docs/tasks/README.md)
- **Standards & Specs:** [`principles/README.md`](./principles/README.md) · [`rules/README.md`](./rules/README.md) · [`agents/README.md`](./agents/README.md) · [`skills/README.md`](./skills/README.md)
- **Full Verification:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`
