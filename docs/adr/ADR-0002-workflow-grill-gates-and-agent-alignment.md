---
id: ADR-0002
title: Mandatory Grill Stop-Gates, Context State Tracking & Core Agent Alignment
date: 2026-12-17
status: accepted # proposed | accepted | superseded | deprecated
owner: architect-agent
featureContext: ../context/grill-context-agent-alignment-2026-12-17/CONTEXT.md
---

# ADR-0002: Mandatory Grill Stop-Gates, Context State Tracking & Core Agent Alignment

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** LLMs invoking `context` routinely bypass `grill-with-docs` (via the automatic fast path in `handoff.md:24`) and auto-advance through `adr` to `plan` without pausing to ask clarifying questions. Simultaneously, `pm-agent` and `architect-agent` lack `prompts/` parity with `ui-ux-agent`, `pm-agent` is unlinked from `adr`, and `app/src/validators/` validates `SKILL.md` structure but not agent `prompts/`.
- **Constraints:** `app/src/validators/skill-integrity.ts:12` caps `SKILL.md` at `MAX_SKILL_LINES = 120`; `cross-references.ts:88-144` strictly enforces bidirectional `AGENT.md` (`skills`) ↔ `SKILL.md` agent links; `.agents/db-agent/` and `.agents/devops-agent/` are empty stubs and must stay unlinked until authored.
- **Success Condition:** Zero silent bypasses of user Q&A or ADR approval, explicit `plan` rejection of ungrilled briefs, full `prompts/` parity and bidirectional skill alignment for core workflow agents, and clean `pnpm validate:strict` execution.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                             | How It Works                                                                                                                                                                                                    | Pros                                                                               | Cons / Risks                                                                   | Best When                                                                |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| **A. Stop-Gates + `grill_status` + Core Agent Parity & Validator** | Mandatory `grill-with-docs` (explicit opt-out only), stop-and-wait gates, `grill_status` in `CONTEXT.md` checked by `plan`, `pm-agent`↔`adr` bi-link, `prompts/` for `pm`/`architect`, and `agent-integrity.ts` | Concrete structural & eval guardrails; honors 120-line caps & KISS; zero CLI bloat | Adds 1 frontmatter field to `CONTEXT.md` and 1 small validator module          | Multi-host skill repos where LLM compliance needs clear structural gates |
| **B. Prose-Only Skill Tightening**                                 | Reword `context`/`grill-with-docs`/`adr` `SKILL.md` prose only; keep templates, `AGENT.md` prompts, and `app/src/validators/` unchanged                                                                         | Minimal diff; zero TypeScript changes                                              | `plan` cannot detect skipped grilling; agent prompt drift goes unchecked       | Single-agent repos without automated validation or cross-tool exports    |
| **C. Stateful CLI Workflow Runner + All 5 Agents**                 | Add a stateful `ctx workflow` state machine to gate transitions in code and author `db-agent` + `devops-agent` immediately                                                                                      | Deterministic local CLI enforcement; populates every directory under `.agents/`    | High maintenance; breaks host-native `/context` flow; premature stub authoring | Centralized orchestrator daemons rather than portable skill packs        |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option A — Stop-Gates + `grill_status` + Core Agent Parity & Integrity Validator.**
- **Why:** Replicates the proven "Mandatory Pre-Requisite Gate" pattern from `.skills/engineering/ui-ux/SKILL.md:28-34` across `context`, `grill-with-docs`, and `adr`, adds a lightweight `grill_status` (`pending | completed | user-opted-out`) contract verified by `plan`, aligns `pm-agent` (Collaborator on `adr`) and `architect-agent` with `prompts/` parity, and mirrors `skill-integrity.ts` with a focused `agent-integrity.ts` validator—keeping total complexity low and fully reversible.
- **Governing Principles / Rules:** [`.principles/single-responsibility.md`](../../.principles/single-responsibility.md), [`.principles/kiss.md`](../../.principles/kiss.md), [`.principles/open-closed.md`](../../.principles/open-closed.md), [`.rules/global/1-3-1-rule.md`](../../.rules/global/1-3-1-rule.md).

## 4. Consequences & Migration Impact

- **Positive:** Eliminates silent fast-path skips; guarantees user Q&A, ADR approval, and Ready Gate pauses; keeps `pm-agent`, `architect-agent`, and `ui-ux-agent` structurally consistent; catches broken agent prompt links in CI.
- **Tradeoffs / Follow-ups:** Existing `docs/context/ui-ux-agent-design-system-2026-12-17/CONTEXT.md` predates `grill_status` (treat missing `grill_status` on historical `ready` docs as legacy or backfill cleanly); `db-agent` and `devops-agent` stay text-only future consultants until authored; update `.evals/context-to-plan/eval.json` `fast-path-no-bloat` to require explicit user opt-out.

## 5. Verification Criteria

- `pnpm typecheck`, `pnpm build`, `pnpm format:check`, and `pnpm validate:strict` pass with zero errors.
- `agent-integrity.ts` validates relative links inside registered `.agents/*/AGENT.md` and `.agents/*/prompts/*.md`, and fails when a registered agent lacks `prompts/system-prompt.md` or `prompts/subagent-invocation.md`.
- Every affected `SKILL.md` remains ≤ 120 lines and `cross-references.ts` confirms bidirectional `pm-agent` ↔ `adr` and core skill links.
- `.evals/context-to-plan/eval.json` includes guardrails for mandatory grilling, stop-and-wait turns, ADR approval, and `plan` rejecting `grill_status: pending`.
