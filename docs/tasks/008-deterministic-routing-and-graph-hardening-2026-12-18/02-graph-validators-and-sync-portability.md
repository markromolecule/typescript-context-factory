---
title: "Graph Validators Hardening & Portable Manifest-Scoped Skill Sync"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/008-deterministic-routing-and-graph-hardening"
base_commit: "be1d151"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, validators, sync-skills, portability]
---

# Phase 02: Graph Validators Hardening & Portable Manifest-Scoped Skill Sync

## Objective

- Close all structural blind spots in `scripts/validate.ts` and make `scripts/sync-skills.ts` 100% portable for submodule teams with safe manifest-scoped `--clean` pruning.

## Prerequisites

- Phase 01 completed.
- Active branch must match `feat/008-deterministic-routing-and-graph-hardening` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/validators/cross-references.ts` — support `skills` + `consultedSkills` bidirectional checks (rejecting overlap between the two on one agent), validate 100% agent coverage of all `.rules/`, and validate `.principles/` & `.rules/typescript/` frontmatter ↔ body link parity.
  - `scripts/lib/validators/agent-integrity.ts` — validate that every path declared in `AGENT.md` frontmatter `rules:` exists on disk.
  - `scripts/lib/loaders/context-loader.ts` — collect `consultedSkills`, `agentRules`, and relative body links inside `.principles/*.md`, `.rules/global/*.md`, and `.rules/typescript/**/*.md` (flagging broken links).
  - `scripts/lib/utils/markdown-links.ts` — preserve fenced code blocks during link rewriting, emit portable **relative** paths for project-scoped submodule installs (`!global` when `factoryRoot` is within host repo), anchor to `factoryRoot` only for `--global` / out-of-tree installs, and rewrite frontmatter `compatibility` paths cleanly.
  - `scripts/sync-skills.ts` — add `--clean` flag backed by `.factory-sync-manifest.json` inside each destination skills folder so removed/renamed factory skills/files are pruned without ever touching host-owned custom skills.
- **Out of Scope:**
  - New `resolve-context.ts` and `check-gates.ts` scripts (Phase 03) and unit tests (Phase 04).
- **Applicable Rules & Principles:** [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.rules/typescript/common/type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`.rules/typescript/common/error-handling.md`](../../../.rules/typescript/common/error-handling.md), [`.rules/typescript/common/module-and-imports.md`](../../../.rules/typescript/common/module-and-imports.md).

## Tasks

- [x] `02.1` — Validate relative Markdown links in `.principles/` & `.rules/` and enforce frontmatter ↔ body link parity for `.principles/*.md` (`appliesTo`) and `.rules/typescript/**/*.md` (`principles`).
- [x] `02.2` — Validate `AGENT.md` `rules:` path existence in `agent-integrity.ts` and enforce 100% rule coverage across registered agents in `cross-references.ts`.
- [x] `02.3` — Upgrade `validateAgentSkillCrossReferences` to validate both `skills` and `consultedSkills` bidirectionally and disallow duplicates across both lists.
- [x] `02.4` — Fix `rewritePortableMarkdownLinks` (fenced-code preservation, relative project-scoped links vs. absolute `--global` links, `compatibility` path rewriting).
- [x] `02.5` — Implement manifest-scoped `--clean` pruning in `scripts/sync-skills.ts` (including `--dry-run` reporting of planned deletions).

## Verification

- **Checks:** `pnpm typecheck && pnpm validate:strict && node scripts/sync-skills.ts --targets codex,claude --clean --dry-run`
- **Test Cases:** Passing strict validation on repo (0 findings); dry-run shows planned relative-link sync & manifest write without modifying disk.

## Risks & Rollback

- Relative path rewriting must normalize POSIX separators across OSes and handle custom submodule mount folders (not just `.context-factory/`).
