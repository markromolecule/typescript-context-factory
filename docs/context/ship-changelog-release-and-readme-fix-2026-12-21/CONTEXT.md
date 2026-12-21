---
feature: ship-changelog-release-and-readme-fix
date: 2026-12-21
status: shipped
grill_status: completed # pending | completed | user-opted-out
owner: pm-agent
reviewers: [architect-agent, devops-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: `/ship` Changelog & Release Tagging Contract + Root `README.md` Fix

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** (1) `skills/productivity/ship/` has no standardized `CHANGELOG.md` template or release-tagging workflow, making it harder for users to track user-facing changes across PRs while risking accidental release triggers if tags are pushed blindly; (2) `.github/README.md` takes precedence over root `README.md` on GitHub's repository homepage, hiding the project overview behind CI/workflow docs.
- **User Value:** Every shipped PR consistently documents user-readable changes in `CHANGELOG.md` without prematurely firing release workflows, explicit opt-in release tagging follows SemVer + annotated Git tags safely, and GitHub displays the updated root `README.md` as the repository landing page.
- **Success Criteria:**
  - `templates/CHANGELOG.md` exists (Keep a Changelog + SemVer, compact and token-efficient).
  - `skills/productivity/ship/` (`SKILL.md` ≤ 120 lines + `references/pr-workflow.md` + `agents/pr-agent/AGENT.md`) mandates `CHANGELOG.md` (`[Unreleased]`) updates on every PR while strictly gating Git release tags (`vX.Y.Z`) behind explicit user opt-in.
  - `.github/README.md` no longer shadows root `README.md` on GitHub, root `README.md` is refreshed, and all validators/tests (`pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`) pass cleanly.

## 2. Actors, Ownership & Boundaries

| Actor / System    | Permissions / Authority                                                | Boundary Touched                                                      |
| ----------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `pr-agent`        | Owns `/ship`, `CHANGELOG.md` updates, and opt-in release tag workflow  | `skills/productivity/ship/`, `agents/pr-agent/AGENT.md`, `templates/` |
| `architect-agent` | Reviews ADR fork, index-discovery/validator updates, and root `README` | `scripts/lib/loaders/`, `scripts/lib/sync/`, `scripts/tests/`         |
| `devops-agent`    | Consulted on Git tag release safety and `.github/` workflow alignment  | `.github/workflows/release.yml`, `.github/` index                     |

## 3. Scope & Non-Goals

- **In Scope:**
  - Add `templates/CHANGELOG.md` (Keep a Changelog 1.1.0 + SemVer) and bootstrap root `CHANGELOG.md` for this repo (with `## [Unreleased]` notes) + add `"CHANGELOG.md"` to `FACTORY_LAYOUT.releaseEntries` in `scripts/lib/config/layout.ts`.
  - Upgrade `skills/productivity/ship/SKILL.md` (≤ 120 lines), `references/pr-workflow.md`, `templates/PR.md`, and `agents/pr-agent/AGENT.md` to two-mode `/ship`:
    1. **Default PR Mode:** Always update root `CHANGELOG.md` under `## [Unreleased]` (scaffolding from `templates/CHANGELOG.md` if absent); **never** create or push Git release tags automatically.
    2. **Explicit Release Mode (opt-in after merge, e.g. `/ship release vX.Y.Z`):** Promote `[Unreleased]` → `[X.Y.Z] - YYYY-MM-DD`, sync `package.json` version (if present), verify clean release branch, create annotated tag `git tag -a vX.Y.Z -m "..."`, and **pause (`⏸`) for explicit confirmation** before `git push origin vX.Y.Z`.
  - Rename `.github/README.md` → `.github/AUTOMATION.md`, update `layout.ts`, `document-discovery.ts`, `index-targets.ts`, `index-sync.ts`, `index-integrity.ts` (including regression guard forbidding `.github/README.md`), unit tests, and cross-repo links.
  - Refresh root `README.md` (fix clone/submodule URL to `typescript-context-harness`, document `CHANGELOG.md` & opt-in release tagging flow, sync index table).
- **Non-Goals (Explicitly Excluded):**
  - Cutting or pushing an actual Git release tag (`vX.Y.Z`) in this PR.
  - Adding custom release wrapper scripts to consumer host repos (preserve zero-script `git`/`gh` portability per `ADR-0014`).
  - Modifying `.github/workflows/release.yml` runtime behavior (remains tag-triggered on `v*.*.*`).
  - Note on Git branch: `HEAD` is on already-merged `feat/015-ui-ux-skill-and-design-template` (PR #18 merged); `plan` must branch from fresh `origin/main` rather than nesting.

## 4. Key Scenarios & Recovery

| Scenario             | Trigger                                      | Expected Outcome                                                            | Failure / Recovery                                                    |
| -------------------- | -------------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Normal PR `/ship`    | Feature branch ready to ship                 | Updates `CHANGELOG.md` under `## [Unreleased]`; opens PR; **no tag pushed** | Missing `CHANGELOG.md` → scaffold from `templates/CHANGELOG.md`       |
| Explicit release cut | User explicitly asks to cut `vX.Y.Z` release | Promotes `[Unreleased]` → `[X.Y.Z]`, syncs version, tags + pauses to push   | Dirty branch / version mismatch / unapproved push → abort safely      |
| GitHub repo homepage | Visitor opens repo on GitHub                 | Root `README.md` renders on homepage (no `.github/README.md` hijacking)     | Validator enforces `.github/` index without using `.github/README.md` |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                               | State      | Fact & Consequence                                                                                           |
| --------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------ |
| `.github/README.md:1-33`                                  | `verified` | GitHub renders `.github/README.md` ahead of root `README.md`, hiding the project overview on homepage.       |
| `scripts/lib/loaders/document-discovery.ts:12-30,122-131` | `verified` | Hardcodes `.github/README.md` in `REQUIRED_INDEX_READMES` and discovers index files by `README.md`.          |
| `scripts/lib/loaders/index-targets.ts:26,51-66`           | `verified` | Maps `.github/` targets to `.github/README.md` for validation and `sync-indexes.ts`.                         |
| `.github/workflows/release.yml:3-6,29-39`                 | `verified` | Triggers GitHub Release automatically on `push: tags: v*.*.*` and checks `v<package.json.version>`.          |
| `skills/productivity/ship/SKILL.md:1-69`                  | `verified` | 69 lines (budget 120); currently covers docs/PR/CI loop without `CHANGELOG.md` or release-tag rules.         |
| `templates/README.md:15-26`                               | `verified` | Currently has 9 templates; no `CHANGELOG.md` template yet.                                                   |
| `README.md:1-98`                                          | `verified` | Root README references `typescript-context-factory.git` (repo remote moved to `typescript-context-harness`). |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** _Link 1 row per decision—do not duplicate ADR rationale here._
  - [`ADR-0016`](../../adr/ADR-0016-ship-changelog-release-tagging-and-github-index.md) — (`accepted`) Two-mode `/ship` (`[Unreleased]` changelog + opt-in gated release tagging) and `.github/AUTOMATION.md` index with `.github/README.md` regression guard.

## 7. Open Unknowns & Blockers

- None (all blocking unknowns resolved and `ADR-0016` accepted on `2026-12-21`).

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-21`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
