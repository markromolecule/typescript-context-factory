# Maintenance & Contributing Guide

How to validate, extend, and keep `typescript-context-factory` synchronized over time — both locally and through automated GitHub Actions.

> **Navigation:** [Guides Hub (`README.md`)](./README.md) · [Submodule Setup](./submodule-setup.md) · [Workflow Guide](./workflow-guide.md) · [Architecture & Relationships](./architecture-and-relationships.md)

---

## 1. Local Commands

Run these from the `typescript-context-factory` root (requires Node.js `>= 22.18.0` and `pnpm`, zero build step):

```bash
pnpm typecheck                                 # Type-check scripts/ (tsc --noEmit)
pnpm test                                      # Run zero-dependency node:test unit tests
pnpm validate                                  # Report schema, link, and index findings
pnpm validate:strict                           # Same as validate, exiting 1 on any finding
pnpm resolve:context -- --files <csv>          # Resolve minimal rules, principles & specialists
pnpm check:gates -- --gate pre-plan --context <path> # Run mechanical workflow gate checks
pnpm check:staleness                           # Flag overdue principle reviewAfter dates & stalled contexts
pnpm sync-skills -- --targets codex,claude --clean   # Export flat skills & prune stale managed files
pnpm bootstrap:host -- --targets codex,claude        # One-step host skill sync + AGENTS.md/CLAUDE.md wiring
pnpm sync:indexes                                    # Auto-sync rule↔principle cross-references & single-source README indexes
pnpm archive:context -- --context <path>             # Move shipped/archived CONTEXT.md out of CONTEXT-MAP.md into ARCHIVE.md
pnpm new skill <name>                           # Scaffold an artifact and register its index link
pnpm hooks:install                              # Opt in to this checkout's commit hooks
pnpm format                                    # Format .ts, .md, and .json with Prettier
pnpm format:check                              # Verify formatting without modifying files
```

Scaffold an authored artifact with `pnpm new <kind> <name>`. Supported kinds are `skill`, `rule`, `agent`, `principle`, and `adr`; add `--domain <name>` to create a TypeScript rule under `rules/typescript/<name>/`. The command refuses existing targets and runs `pnpm sync:indexes` after creation. Review and replace each `TODO` and complete required cross-references before strict validation.

---

## 2. Checklist When Adding or Updating Artifacts

Because [`index-integrity.ts`](../../scripts/lib/validators/index-integrity.ts) and [`cross-references.ts`](../../scripts/lib/validators/cross-references.ts) enforce strict connectivity, follow this quick checklist whenever you add or rename files:

| What You Changed                                    | Required Companion Updates                                                                                                                                                                                       |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| New principle in `principles/`                      | Match [`principles.schema.json`](../../schemas/principles.schema.json), link it in [`principles/README.md`](../../principles/README.md), and ensure every `appliesTo` TypeScript rule links back in `principles` |
| New global rule in `rules/global/`                  | Match [`global-rule.schema.json`](../../schemas/global-rule.schema.json) and link it in [`rules/global/README.md`](../../rules/global/README.md)                                                                 |
| New TypeScript rule in `rules/typescript/<domain>/` | Match [`typescript-rule.schema.json`](../../schemas/typescript-rule.schema.json), register in an owner `AGENT.md` `rules:`, then run `pnpm sync:indexes` (auto-syncs `principles/*.md` & READMEs)                |
| New agent in `agents/<name>/`                       | Create single-source `AGENT.md` (`ADR-0012`), ensure every listed `SKILL.md` links back, then run `pnpm sync:indexes`                                                                                            |
| New skill in `skills/<category>/<name>/`            | Keep `SKILL.md` ≤ 120 lines, include `agents/openai.yaml`, link every `references/*.md`, sync owner `AGENT.md` `skills`, then run `pnpm sync:indexes`                                                            |
| New template in `templates/`                        | Create template and run `pnpm sync:indexes`                                                                                                                                                                      |
| New ADR in `docs/adr/`                              | Create via `pnpm new adr <slug>`, link in [`docs/context/CONTEXT-MAP.md`](../context/CONTEXT-MAP.md) once `accepted`, and run `pnpm sync:indexes`                                                                |
| New feature context or task plan                    | Link active `CONTEXT.md` in [`docs/context/CONTEXT-MAP.md`](../context/CONTEXT-MAP.md) (archive via `pnpm archive:context` at `/ship`) and run `pnpm sync:indexes`                                               |
| New developer guide in `docs/guide/`                | Add guide under `docs/guide/` and run `pnpm sync:indexes`                                                                                                                                                        |
| New script module in `scripts/`                     | Add script/module and run `pnpm sync:indexes`                                                                                                                                                                    |

---

## 3. Automated CI & Scheduled Checks

All repository checks run automatically via [`.github/AUTOMATION.md`](../../.github/AUTOMATION.md):

- **Push & PR CI ([`ci.yml`](../../.github/workflows/ci.yml)):** Enforces `pnpm format:check`, `pnpm typecheck` (Node 22 & 24), `pnpm test`, and `pnpm validate:strict`.
- **PR Hygiene ([`pr-checks.yml`](../../.github/workflows/pr-checks.yml)):** Validates Conventional Commit PR titles per [`rules/global/git-commit.md`](../../rules/global/git-commit.md).
- **Daily Maintenance ([`daily-maintenance.yml`](../../.github/workflows/daily-maintenance.yml)):** Runs `pnpm check:staleness` and `pnpm validate:strict` daily at `02:00 UTC`.
- **Security & Releases ([`security.yml`](../../.github/workflows/security.yml), [`release.yml`](../../.github/workflows/release.yml)):** Weekly audits and semver release publishing for host submodule pinning.

---

## 4. Before Opening a Pull Request

1. Run the full verification gate:
   ```bash
   pnpm typecheck && pnpm test && pnpm validate:strict && pnpm check:staleness && pnpm format:check
   ```
2. Follow [`rules/global/git-commit.md`](../../rules/global/git-commit.md) for both commit subjects and the PR title (e.g. `feat(docs): add submodule-first guides and index validation`).
3. Keep PRs scoped to an isolated task branch (never push directly to `main`).
