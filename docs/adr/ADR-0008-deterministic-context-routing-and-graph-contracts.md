---
id: ADR-0008
title: Deterministic On-Demand Context Routing, Split Agent Consultation & Mechanical Gate Checks
date: 2026-12-18
status: accepted # proposed | accepted | superseded | deprecated
owner: architect-agent
featureContext: ../context/deterministic-routing-and-graph-hardening-2026-12-18/CONTEXT.md
---

# ADR-0008: Deterministic On-Demand Context Routing, Split Agent Consultation & Mechanical Gate Checks

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** Agents currently discover applicable rules and enforce workflow guardrails via prompt-only checklists, burning tokens on context-hunting and retries. Meanwhile, 18/32 rules set `alwaysApply: true` despite narrow `appliesTo` globs, 10/32 rules have no owning agent, `agent.schema.json` flattens skill ownership and lazy consultation into one `skills:` array (forcing `ui-ux-agent` into unlinked backticks), and project-scoped `sync-skills.ts` writes machine-specific absolute paths without safe pruning.
- **Constraints:** Must preserve zero-build native TypeScript (`scripts/`, [`ADR-0003`](./ADR-0003-scripts-automation-and-cli-removal.md)), keep token overhead minimal, never duplicate `.rules/` into host repos or delete host-owned skills, and avoid user-facing bureaucracy.
- **Success Condition:** Skills resolve minimal applicable rules/principles/specialists and verify hard workflow invariants deterministically in < 100ms, while `pnpm validate:strict` enforces 100% agent rule coverage, principle/rule body-link parity, and explicit owner vs. consultant links.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                     | How It Works                                                                                                                                                                                                                                                                                                      | Pros                                                                                                     | Cons / Risks                                                                     | Best When                                                       |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **A. Prompt-Only Hardening + Flat `skills:`**              | Keep prose checklists, add `ui-ux-agent` to flat `skills:`, keep 18 `alwaysApply: true` rules, and rely on LLM self-checks for gates                                                                                                                                                                              | Zero new scripts or schema fields                                                                        | High token waste on rule discovery/retries; conflates owners with consultants    | Tiny static repos with < 10 rules and low automation            |
| **B. Committed `context-graph.json` + Host Rule Exports**  | Pre-compile a committed graph JSON and export `.rules/` copies into host `.cursor/rules/` & `.claude/rules/` via `sync-skills.ts`                                                                                                                                                                                 | Auto-loads rules outside slash skills; pre-computed index                                                | Duplicates rules across host repos; committed JSON adds Git noise & token risk   | Multi-tool orgs prioritizing ad-hoc chat over guided skills     |
| **C. On-Demand Routing + Split Schema + Mechanical Gates** | Add `consultedSkills` in `agent.schema.json`; restrict `alwaysApply: true` to 6 universal `common/` rules; compute routing on demand via `resolve-context.ts` (compact plain text + `--json`); enforce hard invariants via `check-gates.ts`; manifest-scoped `sync-skills.ts --clean` with relative project links | Cuts base rule load 67%, zero duplicate host rule trees, zero committed artifacts, fast mechanical gates | Adds two lean native-TS scripts (`resolve-context.ts`, `check-gates.ts`) & tests | Token-conscious autonomous workflows mounted as a Git submodule |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option C — On-Demand Routing + Split Schema + Mechanical Gates**.
- **Why:** Option A leaves token waste and prompt-drift intact, while Option B violates anti-bloat and single-source-of-truth discipline by duplicating `.rules/` into host repos and committing generated JSON. Option C stays strictly zero-build, computes glob/layer routing on the fly (~20ms) with ultra-compact output (`RULES:` / `PRINCIPLES:` / `SPECIALISTS:`), separates `skills` (owner/collaborator) from `consultedSkills` (lazy consultant) in `schemas/agent.schema.json`, hard-fails only non-negotiable invariants in `check-gates.ts` (warning on soft line budgets unless `--strict`), and scopes `sync-skills.ts --clean` via a factory manifest so host teams' custom skills are never touched.
- **Governing Principles / Rules:** [`.principles/kiss.md`](../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../.principles/single-responsibility.md), [`.rules/typescript/common/pragmatic-design.md`](../../.rules/typescript/common/pragmatic-design.md), [`.rules/global/git-commit.md`](../../.rules/global/git-commit.md).

## 4. Consequences & Migration Impact

- **Positive:** 67% smaller unconditional rule set (18 → 6), 100% agent rule coverage (32/32), validated `ui-ux-agent` consultant links, portable relative submodule links, and fast mechanical pre-plan/pre-execute/pre-ship gates.
- **Tradeoffs / Follow-ups:** Update `schemas/agent.schema.json`, agent specs (`consultedSkills` + 10 previously orphaned rules), 12 layer rules (`alwaysApply: false`), 5 drifted `.principles/*.md` bodies, `scripts/validate.ts` validators, `scripts/sync-skills.ts`, add `scripts/resolve-context.ts` + `scripts/check-gates.ts` + minimal `node:test` tests, and surgically wire `plan`/`execute`/`review`/`ship` skills.

## 5. Verification Criteria

- `pnpm validate:strict` fails on drifted principle/rule body links, broken `AGENT.md` `rules:`, orphaned rules, or mismatched `skills`/`consultedSkills` links—and passes with 0 findings on the updated repo.
- `node scripts/resolve-context.ts --files <paths>` deterministically returns only matching layer rules + universal `common/` rules, governing principles, and triggered specialist agents.
- `node scripts/check-gates.ts --gate <pre-plan|pre-execute|pre-ship>` exits `1` on hard invariant failures, warns (exit `0`) on soft line budgets unless `--strict`, and exits `0` on valid inputs.
- `node scripts/sync-skills.ts --clean` writes portable relative links for project-scoped submodule installs and never deletes non-manifest host skills; `pnpm test` (`node --test`) passes in CI.
