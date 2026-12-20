# Maintenance & Contributing Guide

How to validate, extend, and keep `typescript-context-factory` synchronized over time — both locally and through automated GitHub Actions.

> **Navigation:** [Guides Hub (`HOME.md`)](./HOME.md) · [Submodule Setup](./submodule-setup.md) · [Workflow Guide](./workflow-guide.md) · [Architecture & Relationships](./architecture-and-relationships.md)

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
pnpm sync:indexes                               # Update explicitly marked generated README links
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
| New TypeScript rule in `rules/typescript/<domain>/` | Match [`typescript-rule.schema.json`](../../schemas/typescript-rule.schema.json), add to `rules/typescript/<domain>/README.md`, and add its path to each referenced principle's `appliesTo`                      |
| New agent in `agents/<name>/`                       | Create `AGENT.md` + `prompts/{system-prompt,subagent-invocation}.md`, link it in [`agents/README.md`](../../agents/README.md), and ensure every listed `SKILL.md` links back                                     |
| New skill in `skills/<category>/<name>/`            | Keep `SKILL.md` ≤ 120 lines, include `agents/openai.yaml`, link every `references/*.md`, update `skills/<category>/README.md` + [`skills/README.md`](../../skills/README.md), and sync owner `AGENT.md` `skills` |
| New template in `templates/`                        | Add it to [`templates/README.md`](../../templates/README.md)                                                                                                                                                     |
| New ADR in `docs/adr/`                              | Link it in [`docs/adr/README.md`](../adr/README.md) and (once `accepted`) add a 1-line row in [`docs/context/CONTEXT-MAP.md`](../context/CONTEXT-MAP.md)                                                         |
| New feature context or task plan                    | Link `CONTEXT.md` in [`docs/context/CONTEXT-MAP.md`](../context/CONTEXT-MAP.md) and `TASK.md` in [`docs/tasks/README.md`](../tasks/README.md)                                                                    |
| New developer guide in `docs/guide/`                | Link it in [`docs/guide/README.md`](./README.md) and [`docs/guide/HOME.md`](./HOME.md)                                                                                                                           |
| New script module in `scripts/`                     | Link it in [`scripts/README.md`](../../scripts/README.md)                                                                                                                                                        |

---

## 3. Automated CI & Scheduled Checks

All repository checks run automatically via [`.github/README.md`](../../.github/README.md):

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
