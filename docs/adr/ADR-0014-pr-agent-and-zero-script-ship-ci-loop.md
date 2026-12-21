---
id: ADR-0014
title: Dedicated pr-agent and Zero-Script Automated PR/CI Verification Loop in ship
date: 2026-12-21
status: accepted # proposed | accepted | superseded | deprecated
owner: architect-agent
featureContext: ../context/agent-driven-ship-workflow-2026-12-21/CONTEXT.md
---

# ADR-0014: Dedicated `pr-agent` and Zero-Script Automated PR/CI Verification Loop in `ship`

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** [`skills/productivity/ship/SKILL.md`](../../skills/productivity/ship/SKILL.md) ends right after `gh pr create`, lacks a standardized PR template, and forces users to manually monitor CI/CD checks, copy-paste failing GitHub Actions logs, triage review-bot comments, and sync drifting branches back into the agent loop. Meanwhile, `architect-agent` already owns 9 skills (`agents/architect-agent/AGENT.md:7-16`), and adding custom wrapper scripts would bloat consumer repositories.
- **Constraints:** Add zero new custom shell/TS scripts; keep `SKILL.md` ≤ 120 lines with all `references/*.md` linked (`skill-integrity.ts:13,106-144`); preserve strict bidirectional `AGENT.md` ↔ `SKILL.md` wiring (`agent-skill-links.ts:8-101`); enforce single-source `AGENT.md` (`ADR-0012`) and Git safety rules (`rules/global/git-commit.md`: no force-push, no `--no-verify`, never push to `main`, never auto-merge).
- **Success Condition:** A cohesive **TEMPLATE (`templates/PR.md`) + AGENT (`agents/pr-agent/AGENT.md`) + WORKFLOW (`ship/SKILL.md` + `references/pr-workflow.md`)** triad drives PR creation, `gh pr checks --watch`, bounded CI/review fix iterations (≤ 3 cycles), and conflict-free base sync using only native `git`/`gh` CLI, stopping cleanly at Merge-Ready.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                            | How It Works                                                                                                                                                                                                                                      | Pros                                                                                                                                  | Cons / Risks                                                                                                   | Best When                                                                      |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **A. Dedicated `pr-agent` + `templates/PR.md` + `ship` workflow** | Add `agents/pr-agent/AGENT.md` as primary owner of `ship` (`architect-agent`, `pm-agent`, `devops-agent` as collaborators/consultants); add `templates/PR.md` and `skills/productivity/ship/references/pr-workflow.md` using pure `git`/`gh` CLI. | Clean separation of PR/CI delivery from architecture; zero custom scripts; portable across any host repo; keeps `ship/SKILL.md` lean. | Adds a 6th agent (`5 → 6`) requiring index, handoff, guide, and eval updates.                                  | PR lifecycle, CI triage, and review iteration are first-class delivery duties. |
| **B. Expand `devops-agent` to own `ship`**                        | Move `ship` ownership from `architect-agent` to `devops-agent` and add `templates/PR.md` + `references/pr-workflow.md`.                                                                                                                           | Keeps agent roster at 5; reuses existing CI/CD specialist metadata.                                                                   | Conflates cloud infra/deploy/observability advising with per-PR code/review loops.                             | Teams want a single combined infra + PR delivery persona.                      |
| **C. Keep `architect-agent` + script-backed PR poller**           | Leave ownership on `architect-agent` and add a Node/TS polling script under `scripts/` to watch checks and format PR bodies.                                                                                                                      | Deterministic CLI polling output; zero agent roster changes.                                                                          | Violates zero-bloat constraint; burdens host repos with extra script maintenance; overloads `architect-agent`. | Host repos already standardize on custom wrapper CLIs for GitHub API calls.    |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option A — Dedicated `pr-agent` + `templates/PR.md` + Zero-Script `ship` PR/CI Workflow.**
- **Why:** Option A satisfies SRP by giving PR formatting, CI/CD check monitoring, review-comment triage, conflict-free base sync (`git merge --no-edit`), and Merge-Ready verification a dedicated single-source owner (`agents/pr-agent/AGENT.md`), without overloading `architect-agent` or conflating `devops-agent`'s infrastructure scope. Keeping all orchestration in Markdown (`SKILL.md` + `references/pr-workflow.md` + `templates/PR.md`) driving native `git`/`gh` CLI eliminates script bloat in consumer repos while keeping existing factory-only maintenance calls (`sync-indexes.ts`, `archive-context.ts`, `check-gates.ts`) strictly conditional to edits inside `typescript-context-factory`. Bounded 3-iteration circuit-breakers, ≤ 1 flake rerun, and a hard stop at Merge-Ready preserve safety.
- **Governing Principles / Rules:** [`principles/single-responsibility.md`](../../principles/single-responsibility.md), [`principles/kiss.md`](../../principles/kiss.md), [`rules/global/1-3-1-rule.md`](../../rules/global/1-3-1-rule.md), [`rules/global/git-commit.md`](../../rules/global/git-commit.md).

## 4. Consequences & Migration Impact

- **Positive:** Standardized PR bodies via `templates/PR.md` (with optional host `.github/pull_request_template.md` sync guidance); autonomous post-push CI & review-comment fix loop reducing user–agent copy-paste friction; zero new scripts; clear ownership boundary between `architect-agent`, `pr-agent`, `pm-agent`, and `devops-agent`.
- **Tradeoffs / Follow-ups:** Update `architect-agent/AGENT.md` (`skills` → `consultedSkills` for `ship`), `pm-agent/AGENT.md`, `devops-agent/AGENT.md`, `skills/productivity/ship/SKILL.md` + `agents/openai.yaml`, `skills/productivity/context/references/handoff.md`, `docs/guide/`, `agents/README.md`, `templates/README.md`, and `evals/autonomous-delivery/eval.json`.

## 5. Verification Criteria

- `agents/pr-agent/AGENT.md` passes `schemas/agent.schema.json`, `agent-integrity.ts`, and bidirectional `agent-skill-links.ts` checks with zero findings.
- `skills/productivity/ship/SKILL.md` stays ≤ 120 lines, declares `templates/PR.md` and `skills/productivity/ship/references/pr-workflow.md` in compatibility/links, and adds zero new files under `scripts/`.
- `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` pass cleanly, and `evals/autonomous-delivery/eval.json` covers PR template usage, CI watch/fix iteration, review-comment triage, conflict-free base sync, and Merge-Ready stop gate.
