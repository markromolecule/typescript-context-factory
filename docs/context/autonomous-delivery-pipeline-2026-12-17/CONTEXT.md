---
feature: autonomous-delivery-pipeline
date: 2026-12-17
status: ready
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Autonomous Post-Plan Delivery Pipeline (`execute → test → review → docs → ship`)

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** The factory workflow currently ends at `plan` (`TASK.md`), forcing manual prompts between every phase, ad-hoc testing/review, inconsistent API/feature documentation, and manual shipping to `task_branch`.
- **User Value:** After the user approves `TASK.md`, the agent autonomously executes Phase 01 → Phase N continuously with targeted verification, runs adversarial end-to-end tests that hunt for unconsidered edge cases, reviews and fixes code against `.rules/typescript/` & `.principles/`, documents new endpoints/features, and commits + pushes cleanly to `origin/<task_branch>`.
- **Success Criteria:**
  - 4 new skills (`.skills/productivity/execute/`, `.skills/engineering/test/` + `references/`, `.skills/engineering/review/` + `references/`, `.skills/productivity/ship/`) each stay ≤ 120 lines with valid `agents/openai.yaml` and pass `pnpm validate:strict`.
  - `.templates/FEATURE-DOC.md` provides a lean host-first fallback template for documenting endpoints (e.g. `POST /api/<feature>`) and features before shipping.
  - `plan/SKILL.md`, `context/references/handoff.md`, `architect-agent`, `pm-agent`, `docs/guide/HOME.md`, `.skills/README.md`, `.templates/README.md`, and `.evals/` reflect the complete pipeline with pre-authorized `task_branch` commit+push on `TASK.md` approval and strict 3-attempt circuit-breakers.

## 2. Actors, Ownership & Boundaries

| Actor / System     | Permissions / Authority                                                       | Boundary Touched                                                  |
| ------------------ | ----------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| User / Developer   | Approves `CONTEXT.md`, ADRs, `TASK.md` (pre-authorizing `task_branch` push)   | Pre-plan `⏸` gates, circuit-breaker escalations, final PR merge   |
| `architect-agent`  | Primary Owner of `execute`, `test`, `review`, `ship` (+ `grill`/`adr`/`plan`) | `.agents/architect-agent/`, `.skills/`, host `src/` & tests       |
| `pm-agent`         | Collaborator on `ship` (verifies feature/API docs align with `CONTEXT.md`)    | `.agents/pm-agent/`, `ship/SKILL.md`, `docs/`                     |
| Specialist Agents  | Lazy-loaded consultants (`ui-ux-agent` when UI touched; `db`/`devops` stubs)  | Touched domain layers only                                        |
| Factory Validators | Enforces ≤120-line `SKILL.md`, `openai.yaml`, agent↔skill bi-links            | `scripts/lib/validators/` (`skill-integrity`, `cross-references`) |

## 3. Scope & Non-Goals

- **In Scope:**
  - Create `.skills/productivity/execute/` (`SKILL.md`, `agents/openai.yaml`) — continuous Phase 01 → N orchestrator (zero pauses between phases), strict `HEAD === task_branch` guard, 3-attempt circuit-breaker, per-phase targeted verification, automatic handoff to `test → review → ship`.
  - Create `.skills/engineering/test/` (`SKILL.md`, `references/adversarial-testing.md`, `agents/openai.yaml`) — affected-module anti-mess hygiene + adversarial end-to-end testing that probes failure modes and unconsidered edge cases (failing tests are high-value wins—never weakened to match deliverables).
  - Create `.skills/engineering/review/` (`SKILL.md`, `references/review-checklist.md`, `agents/openai.yaml`) — holistic diff review for bugs, `.rules/typescript/`, `.principles/`, modularity/scalability, and `DESIGN.md` (if UI touched), auto-fixing (leveraging `refactor` rules) and re-running affected tests.
  - Create `.skills/productivity/ship/` (`SKILL.md`, `agents/openai.yaml`) + `.templates/FEATURE-DOC.md` — host-first API/feature documentation (`docs/api/<feature>.md` or `docs/features/<feature>.md` fallback), final verification gate, Conventional Commit(s) per `git-commit.md`, and pre-authorized push to `origin/<task_branch>` (never `main`, never force-push) with PR link/draft option.
  - Align `plan/SKILL.md` (explicit `TASK.md` approval = authorization for autonomous `execute → ship` on `task_branch`), `context/references/handoff.md`, `architect-agent` & `pm-agent` (`AGENT.md` + `prompts/`), `.skills/README.md`, `.templates/README.md`, `docs/guide/HOME.md`, and `.evals/`.
- **Non-Goals (Explicitly Excluded):**
  - Removing pre-plan `⏸` stop gates (`grill-with-docs`, `adr`, `context` Ready Gate, `plan` approval).
  - Auto-opening ready-for-review PRs without user inspection or pushing/merging directly to `main`.
  - Authoring `devops-agent` or `db-agent` in this change (remain future lazy-loaded stubs).
  - Weakening failing tests or adding speculative test clutter outside affected modules.

## 4. Key Scenarios & Recovery

| Scenario                    | Trigger                                     | Expected Outcome                                                               | Failure / Recovery                                                  |
| --------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| Approved `TASK.md` run      | User approves `TASK.md` in `plan`           | Runs Phase 01 → N continuously, then `test → review → docs → ship`             | Branch mismatch (`HEAD !== task_branch`) → abort immediately        |
| Failing phase check         | Typecheck/lint/unit test fails in Phase k   | Auto-diagnoses and fixes within Phase k scope (≤ 3 attempts)                   | Still failing after 3 tries → pause & escalate with error trace     |
| Adversarial test finds gap  | E2E / edge-case test exposes bug or gap     | Real bug within spec → fix & re-verify; unconsidered product case → escalate   | Never weaken/delete failing assertion to force green                |
| Review finds rule violation | Diff violates `.rules/typescript/` or SRP   | Auto-fixes cleanly via `refactor` rules and re-runs affected tests (≤ 3 tries) | Requires unapproved architectural fork → pause & invoke `adr`       |
| New API / feature surface   | Diff adds endpoint (`POST /api/...`) or API | Updates host docs in place, or generates `docs/api/<feature>.md` from template | Non-API feature → updates host docs or `docs/features/<feature>.md` |
| Ship to `task_branch`       | All checks, tests, review & docs pass       | Conventional Commit(s) + `git push -u origin <task_branch>` + PR command/link  | Unrelated dirty files or secrets found → abort & report             |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                                      | State      | Fact & Consequence                                                                                     |
| --------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------ |
| `.skills/productivity/plan/SKILL.md:56-60`                | `verified` | Stops at `TASK.md` approval before `execute`/`test`; clean hook to authorize autonomous delivery.      |
| `.skills/productivity/plan/references/branching.md:28-39` | `verified` | Defines `HEAD === task_branch` guard and push authorization boundary.                                  |
| `.skills/productivity/context/references/handoff.md:5-20` | `verified` | Documents pre-plan pipeline ending at `plan`; needs post-plan autonomous stage table.                  |
| `.agents/architect-agent/AGENT.md:7-14,37`                | `verified` | Lists 5 skills; must add `execute`, `test`, `review`, `ship` to satisfy strict bi-link validation.     |
| `.agents/pm-agent/AGENT.md:7-14`                          | `verified` | Lists 4 skills; must add `ship` as Collaborator on doc alignment to satisfy strict bi-link validation. |
| `.rules/global/git-commit.md:59-62`                       | `verified` | Requires explicit authorization before commit/push; `TASK.md` approval supplies `task_branch` auth.    |
| `scripts/lib/validators/skill-integrity.ts:12`            | `verified` | Enforces `MAX_SKILL_LINES = 120`, valid `openai.yaml`, and zero orphaned `references/*.md`.            |
| `.rules/typescript/api/testing.md`, `database/testing-*`  | `verified` | Existing testing rules ready to ground `.skills/engineering/test/`.                                    |

## 6. Linked Decisions & Supporting Docs

- **ADRs:**
  - [`ADR-0004`](../../adr/ADR-0004-autonomous-post-plan-delivery-pipeline.md) — 4 modular auto-orchestrated post-plan skills (`execute`, `test`, `review`, `ship`), hybrid adversarial testing, host-first docs + `.templates/FEATURE-DOC.md`, pre-authorized `task_branch` push, and lean core-agent ownership (`accepted`).
- **Supporting Docs:** _None needed._

## 7. Open Unknowns & Blockers

| Question                                                          | Owner | Blocks `ready`? | Resolution |
| ----------------------------------------------------------------- | ----- | --------------- | ---------- |
| _None — all material unknowns resolved during `grill-with-docs`._ | —     | `no`            | —          |

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-18`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above (`ADR-0004`)
- [x] Resolved Q&A pruned; handed off to `plan` (`docs/tasks/004-autonomous-delivery-pipeline-2026-12-18/TASK.md`)
