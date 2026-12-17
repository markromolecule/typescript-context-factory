---
feature: grill-context-agent-alignment
date: 2026-12-17
status: ready
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Enforcing `grill-with-docs` in `context`/`adr` & Agent Alignment

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** LLMs running `context` frequently bypass `grill-with-docs` (taking the automatic fast path or self-answering unknowns to auto-advance to `plan`), failing to ask clarifying questions, solidify ADRs with approval, or align agent ownership across `.agents/` and affected skills.
- **User Value:** Every `context` run reliably triggers `grill-with-docs` to interrogate ambiguities with the user, enforces stop-and-wait user gates across grilling, ADR approval, and ready sign-off, and aligns core workflow agents (`pm-agent`, `architect-agent`) with full prompt parity and automated validation.
- **Success Criteria:**
  - `context`, `grill-with-docs`, `adr`, `plan`, and `context/references/` (`handoff.md`, `discovery-readiness.md`) enforce mandatory grilling (explicit user opt-out only) and hard stop-and-wait gates at every interactive boundary, while staying ≤ 120 lines per `SKILL.md`.
  - `.templates/CONTEXT.md` adds `grill_status: pending # pending | completed | user-opted-out` and `plan` rejects briefs where `status !== ready` or `grill_status === pending`.
  - `pm-agent` (Collaborator on `adr`, Owner of `context`) and `architect-agent` (Owner of `grill-with-docs`, `adr`, `plan`) have aligned `AGENT.md` + `prompts/system-prompt.md` + `prompts/subagent-invocation.md` matching `ui-ux-agent`; `ui-ux-agent` stays a lazy-loaded consultant without breaking strict bi-links.
  - `app/src/validators/agent-integrity.ts` validates registered agent prompts & relative links; `.evals/context-to-plan/eval.json` enforces mandatory grilling and stop-gate guardrails; `pnpm typecheck`, `pnpm build`, `pnpm format:check`, and `pnpm validate:strict` pass.

## 2. Actors, Ownership & Boundaries

| Actor / System     | Permissions / Authority                                                         | Boundary Touched                                                         |
| ------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| User / Developer   | Answers grill questions, approves ADRs, confirms `ready` (or opts out)          | Interactive chat turns, `docs/context/`, `docs/adr/`                     |
| `pm-agent`         | Owns `context` & `ready` gate; Collaborator on `grill-with-docs`, `adr`, `plan` | `.agents/pm-agent/` (`AGENT.md` + `prompts/`), `context/`, `adr/`        |
| `architect-agent`  | Owns `grill-with-docs`, `adr`, `plan`, `refactor`; Collaborator on `context`    | `.agents/architect-agent/` (`AGENT.md` + `prompts/`), core skills        |
| Specialist Agents  | Lazy-loaded consultants (`ui-ux-agent` active; `db`/`devops` future stubs)      | `.agents/ui-ux-agent/` (unchanged `skills` scope to preserve bi-links)   |
| Factory Validators | Enforces schemas, ≤120-line `SKILL.md`, agent↔skill bi-links, agent prompts     | `app/src/validators/` (`skill-integrity.ts`, `agent-integrity.ts`, etc.) |

## 3. Scope & Non-Goals

- **In Scope:**
  - Enforce mandatory `grill-with-docs` (explicit user opt-out only) + hard stop-and-wait gates across `.skills/productivity/context/`, `.skills/engineering/grill-with-docs/`, `.skills/productivity/adr/`, `.skills/productivity/plan/`, their `agents/openai.yaml`, and `docs/guide/HOME.md`.
  - Add `grill_status` (`pending | completed | user-opted-out`) to `.templates/CONTEXT.md`, tighten Ready Gate checklist, and require `plan` to verify both `status: ready` and `grill_status !== pending`.
  - Align `.agents/pm-agent/` (wire as Collaborator on `adr`) and `.agents/architect-agent/` with updated `AGENT.md` + new `prompts/system-prompt.md` and `prompts/subagent-invocation.md`; verify `ui-ux-agent` consultant alignment.
  - Add `app/src/validators/agent-integrity.ts` (wired in `context-loader.ts`) to check registered agent `prompts/` presence and relative Markdown links inside `AGENT.md` and `prompts/*.md`.
  - Update `.evals/context-to-plan/eval.json` to require explicit user opt-out for fast path and add mandatory-grill / stop-gate / `grill_status` guardrails.
- **Non-Goals (Explicitly Excluded):**
  - Authoring `db-agent` or `devops-agent` — empty directories remain future lazy-loaded consultants.
  - Building a stateful CLI workflow runner — keep enforcement lightweight and portable across AI clients (`ADR-0002`).
  - Linking `ui-ux-agent` directly into workflow `SKILL.md` files — would force unnecessary `skills` coupling under `cross-references.ts`.

## 4. Key Scenarios & Recovery

| Scenario                    | Trigger                                       | Expected Outcome                                                                                   | Failure / Recovery                                                            |
| --------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Default `/context` flow     | User invokes `context` on a feature request   | Scaffolds `CONTEXT.md` (`grill_status: pending`), enters `grill-with-docs`, stops & asks           | LLM tries to self-answer or skip → prohibited by hard stop-and-wait gate      |
| Explicit fast-path opt-out  | User explicitly says "skip grill / fast path" | Records `grill_status: user-opted-out` only if 0 blocking unknowns/forks; pauses at Ready Gate     | Blocking fork found → refuse fast path and trigger `grill-with-docs` + `adr`  |
| Architectural fork in grill | Grilling surfaces hard-to-reverse decision    | Invokes `adr` (1-3-1, `status: proposed`), stops for user approval → `accepted`, syncs 1-line link | Auto-accepting ADR → prohibited; must stay `proposed` until user approves     |
| Ungrilled brief hits `plan` | `plan` invoked with `grill_status: pending`   | Refuses to branch or create `TASK.md`; routes back to `context` / `grill-with-docs`                | Missing `status: ready` or `grill_status: pending` blocks `git checkout -b`   |
| Agent prompt / link drift   | `pnpm validate:strict` runs on repo           | `agent-integrity.ts` + `cross-references.ts` verify prompts, links, and bi-links                   | Missing `prompts/*.md` or broken link → fails with exact `filePath` & finding |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                                              | State      | Fact & Consequence                                                                                               |
| ----------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `.skills/productivity/context/SKILL.md:38-41`                     | `verified` | Triggers `grill-with-docs` conditionally with no pause-and-ask gate; needs mandatory default + stop gate.        |
| `.skills/productivity/context/references/handoff.md:9,24`         | `verified` | Auto-advances to `plan` and lets LLM auto-skip `grill-with-docs` on fast path; root cause of skipped Q&A.        |
| `.skills/engineering/grill-with-docs/SKILL.md:33-42`              | `verified` | Lacks explicit "STOP turn and wait for user reply" rule; needs hard turn-boundary stop gate.                     |
| `.skills/productivity/adr/SKILL.md:11-15,39`                      | `verified` | Only links `architect-agent` (not `pm-agent`); `status: proposed` wait conflicts with `handoff.md:9`.            |
| `.skills/engineering/ui-ux/SKILL.md:28-34`                        | `verified` | Reference pattern for an explicit pause-and-ask Mandatory Pre-Requisite Gate.                                    |
| `.agents/pm-agent/AGENT.md:1-30`, `architect-agent/AGENT.md:1-38` | `verified` | Both lack `prompts/system-prompt.md` and `prompts/subagent-invocation.md` (unlike `ui-ux-agent`).                |
| `app/src/loaders/context-loader.ts:118-132`                       | `verified` | Runs `validateSkillIntegrity` for skills but no integrity check for agents; clean hook for `agent-integrity.ts`. |
| `app/src/validators/cross-references.ts:88-144`                   | `verified` | Strictly enforces bidirectional `AGENT.md` `skills` ↔ `SKILL.md` links (drives `pm-agent`↔`adr` sync).           |
| `app/src/cli/commands/scaffold.command.ts:83-95`                  | `verified` | Stamps `.templates/CONTEXT.md` directly, so adding `grill_status` propagates to `ctx scaffold context`.          |
| `.evals/context-to-plan/eval.json:62-94`                          | `verified` | `fast-path-no-bloat` expects silent grill skip; must update to explicit opt-out + add stop-gate evals.           |

## 6. Linked Decisions & Supporting Docs

- **ADRs:**
  - [`ADR-0002`](../../adr/ADR-0002-workflow-grill-gates-and-agent-alignment.md) — Mandatory grill stop-gates, `grill_status` contract, `pm-agent`↔`adr` collaboration, core agent `prompts/` parity, and `agent-integrity.ts` validator (`accepted`).
- **Supporting Docs:** _None needed (terms are explicit in `CONTEXT.md` and `handoff.md`)._

## 7. Open Unknowns & Blockers

| Question                                                          | Owner | Blocks `ready`? | Resolution |
| ----------------------------------------------------------------- | ----- | --------------- | ---------- |
| _None — all material unknowns resolved during `grill-with-docs`._ | —     | `no`            | —          |

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals confirmed by user (`2026-12-17`)
- [x] `grill-with-docs` completed (`grill_status: completed`); no material `unknown` or `conflict` remains
- [x] Material architecture fork recorded via `adr` and accepted (`ADR-0002`)
- [x] Resolved Q&A pruned; ready for `plan` handoff
