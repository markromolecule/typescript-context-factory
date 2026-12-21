---
feature: agent-driven-ship-workflow
date: 2026-12-21
status: shipped
grill_status: completed # pending | completed | user-opted-out
owner: pm-agent
reviewers: [architect-agent, devops-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Agent-Driven `ship` & Automated PR/CI Verification Workflow

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** Current [`skills/productivity/ship/SKILL.md`](../../../skills/productivity/ship/SKILL.md) stops immediately after opening a PR (`gh pr create`), lacks a standardized PR template, and has no agent-driven iteration loop to watch CI/CD checks, triage PR review comments, handle base branch drift, or verify merge readiness—creating manual copy-paste friction between the user and agent.
- **User Value:** Reduce user–agent friction during shipping by making PR creation, CI/CD verification (tests, lint, typecheck, build, PR checks), review-comment triage, and bounded fix iterations fully agent-driven via native `git` and `gh` CLI—with **zero new custom scripts** bloating consumer or factory codebases.
- **Success Criteria:**
  - Deliver a cohesive **TEMPLATE + AGENT + WORKFLOW** triad: `templates/PR.md`, `agents/pr-agent/AGENT.md`, and upgraded `skills/productivity/ship/SKILL.md` (≤ 120 lines) + `skills/productivity/ship/references/pr-workflow.md`.
  - Add zero new custom scripts; drive all host-repo shipping and CI iterations purely via native `git` and `gh` CLI (keeping existing factory-only maintenance calls strictly conditional to this repo).
  - Bounded iteration protocol (max 3 fix cycles, ≤ 1 flake rerun) cleanly handles CI failures, actionable review comments, and conflict-free base drift while stopping at Merge-Ready (never auto-merging).
  - `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` pass cleanly.

## 2. Actors, Ownership & Boundaries

| Actor / System       | Permissions / Authority                                                | Boundary Touched                                          |
| -------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------- |
| User / Maintainer    | Approves `TASK.md`, ADRs, and final GitHub PR merge (never auto-merge) | GitHub PR merge decision, branch protections              |
| `pr-agent` (new)     | Primary owner of `ship`; runs `git`/`gh` PR & bounded CI fix loop      | `agents/pr-agent/AGENT.md`, `skills/productivity/ship/`   |
| `architect-agent`    | Hands off post-`review` branch; collaborates on code fixes & `ship`    | `agents/architect-agent/AGENT.md`, `skills/productivity/` |
| `pm-agent`           | Collaborator verifying PR/feature docs align with `CONTEXT.md`         | `agents/pm-agent/AGENT.md`, `skills/productivity/ship/`   |
| `devops-agent`       | Lazy-loaded consultant for CI/CD config, secrets, & deploy readiness   | `agents/devops-agent/AGENT.md`, `.github/workflows/`      |
| GitHub Actions / CLI | Runs CI/CD, PR checks, lint/test suites; queried via `gh` CLI          | `.github/workflows/`, `gh pr checks`, `gh run view`       |

## 3. Scope & Non-Goals

- **In Scope:**
  - **TEMPLATE:** Add `templates/PR.md` (standardized PR description, linked Context/ADR/Task, verification matrix, risks/rollback, merge-readiness checklist) with optional host `.github/pull_request_template.md` sync guidance.
  - **AGENT:** Add dedicated `agents/pr-agent/AGENT.md` as primary owner of `ship` (with `architect-agent`, `pm-agent`, and `devops-agent` as collaborators/consultants under `ADR-0012` single-source rules).
  - **WORKFLOW:** Upgrade `skills/productivity/ship/SKILL.md` (≤ 120 lines) + linked `skills/productivity/ship/references/pr-workflow.md` defining the iterative `git`/`gh` CLI preflight → PR → CI/review watch → bounded fix → Merge-Ready loop; keep existing factory scripts (`sync-indexes.ts`, `archive-context.ts`, `check-gates.ts`) strictly conditional to edits inside `typescript-context-factory`.
  - Sync agent/skill bidirectional links (`architect-agent`, `pm-agent`, `devops-agent`), `skills/productivity/ship/agents/openai.yaml`, `skills/productivity/context/references/handoff.md`, `skills/productivity/execute/SKILL.md`, `docs/guide/`, indexes, and `evals/autonomous-delivery/eval.json`.
- **Non-Goals (Explicitly Excluded):**
  - Adding any new custom shell or TypeScript automation scripts.
  - Auto-merging PRs (always stop at Merge-Ready and wait for explicit user approval to merge).
  - Adding reusable GitHub Actions YAML workflow templates.
  - Rebasing/force-pushing shared history, weakening CI/tests, bypassing hooks (`--no-verify`), or pushing directly to `main`.

## 4. Key Scenarios & Recovery

| Scenario              | Trigger                                         | Expected Outcome                                                               | Failure / Recovery                                                     |
| --------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| Clean first-pass ship | Local checks pass; PR opened via `templates/PR` | `gh pr checks --watch` turns green; PR checklist updated; reported Merge-Ready | Hand off Merge-Ready PR URL + summary; wait for user merge approval    |
| CI check fails        | Remote test/lint/typecheck/PR-title check fails | Inspect `gh run view --log-failed`, fix locally, commit `fix(...)`, push       | Max 3 fix iterations or 2 identical failures → halt & escalate report  |
| PR review comments    | Bot/human leaves review feedback on PR          | Auto-triage actionable bug/lint/rule fixes in ≤ 3-cycle loop + reply via `gh`  | Escalate design, product, or disputed comments to user without pushing |
| Base branch drift     | `mergeStateStatus` is `BEHIND` or `DIRTY`       | Clean `BEHIND`: `git fetch origin && git merge --no-edit origin/<base>`, test  | Any conflict (`DIRTY`): `git merge --abort` immediately and escalate   |
| Flaky CI / infra fail | Transient runner/network error in CI logs       | Distinguish infra flake from code defect; allow ≤ 1 `gh run rerun --failed`    | If rerun fails, treat as real failure or escalate with log excerpt     |
| `gh` missing / unauth | `gh auth status` fails                          | Local checks + push succeed; output Conventional PR title + copyable PR body   | Explicit fallback instructions; zero silent skips                      |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                                         | State      | Fact & Consequence                                                                               |
| ------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------ |
| `skills/productivity/ship/SKILL.md:1-61`                            | `verified` | Stops at `gh pr create`; no PR template, no CI watch/fix loop; calls factory scripts inline.     |
| `agents/architect-agent/AGENT.md:15,49`                             | `verified` | `architect-agent` currently owns 9 skills including `ship`.                                      |
| `agents/devops-agent/AGENT.md:13,40`                                | `verified` | `devops-agent` is currently a passive `consultedSkills` consultant on `ship`.                    |
| `scripts/lib/validators/skill-integrity.ts:13,106-144`              | `verified` | Enforces `SKILL.md` ≤ 120 lines and requires every `references/*.md` to be linked in `SKILL.md`. |
| `scripts/lib/validators/agent-skill-links.ts:8-101`                 | `verified` | Enforces strict bidirectional `AGENT.md` (`skills`/`consultedSkills`) ↔ `SKILL.md` links.        |
| `.github/workflows/pr-checks.yml:19-60`                             | `verified` | Enforces semantic PR title (`action-semantic-pull-request@v6`) and dependency review.            |
| `docs/adr/ADR-0004-autonomous-post-plan-delivery-pipeline.md:17-37` | `verified` | Establishes `execute → test → review → ship` pipeline and 3-attempt circuit-breaker.             |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** _Link 1 row per decision—do not duplicate ADR rationale here._
  - [`ADR-0014`](../../adr/ADR-0014-pr-agent-and-zero-script-ship-ci-loop.md) — Add dedicated `pr-agent`, `templates/PR.md`, and zero-script `git`/`gh` iterative PR/CI workflow in `ship`.

## 7. Open Unknowns & Blockers

None.

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-21`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
