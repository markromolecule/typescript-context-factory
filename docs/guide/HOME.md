# TypeScript Context Factory — Usage Guide

This guide explains how to integrate [`typescript-context-factory`](https://github.com/markromolecule/typescript-context-factory.git) as a **Git submodule** into your TypeScript application repository, expose its skills to AI coding agents (Claude Code, Codex, Cursor, Antigravity, Gemini CLI), and run the end-to-end feature workflow.

## Prerequisites

- **Git** (with submodule support)
- **Node.js `>= 22.18.0`** (runs TypeScript maintenance scripts natively with zero build step)
- **pnpm** (`corepack` or standalone `pnpm`)

---

## 1. Add as a Git Submodule

From the root of your application repository, mount the factory under `.context-factory/`:

```bash
git submodule add https://github.com/markromolecule/typescript-context-factory.git .context-factory
git submodule update --init --recursive
```

Commit the new `.gitmodules` and submodule pointer:

```bash
git add .gitmodules .context-factory
git commit -m "chore: add typescript-context-factory submodule"
```

### Cloning a Repository That Already Uses the Submodule

Teammates cloning your project should include `--recurse-submodules`:

```bash
git clone --recurse-submodules <your-project-repo-url>
```

If someone already ran a regular `git clone`, initialize the submodule afterward:

```bash
git submodule update --init --recursive
```

---

## 2. Sync Skills to Your AI Clients (`/` and `$`)

Install runtime dependencies inside `.context-factory/` (no build step required):

```bash
pnpm --dir .context-factory install --frozen-lockfile
```

Then export the canonical skills (`context`, `grill-with-docs`, `adr`, `plan`, `execute`, `test`, `review`, `ship`, `refactor`, `ui-ux`) into flat client discovery folders:

### Option A — Project-Scoped Sync (Recommended for Teams)

Run from your host repository root:

```bash
# Preview planned writes first
node .context-factory/scripts/sync-skills.ts --targets codex,claude --dry-run

# Sync for Codex (.agents/skills/) and Claude Code (.claude/skills/)
node .context-factory/scripts/sync-skills.ts --targets codex,claude

# Or sync for all supported clients (codex, claude, cursor, antigravity, gemini)
node .context-factory/scripts/sync-skills.ts --targets all
```

`sync-skills.ts` exports flat skill folders and automatically rewrites relative Markdown links so every reference to `.rules/`, `.principles/`, `.templates/`, `.agents/`, and sibling skills resolves accurately inside your project.

| Target        | Project Discovery Path | Global (`--global`) Path        |
| ------------- | ---------------------- | ------------------------------- |
| `codex`       | `.agents/skills/`      | `~/.agents/skills/`             |
| `claude`      | `.claude/skills/`      | `~/.claude/skills/`             |
| `cursor`      | `.cursor/skills/`      | `~/.cursor/skills/`             |
| `antigravity` | `.agents/skills/`      | `~/.gemini/antigravity/skills/` |
| `gemini`      | `.gemini/skills/`      | `~/.gemini/skills/`             |

### Option B — Global Sync (Works Across Every Repo)

Run once from a local clone of `typescript-context-factory`:

```bash
pnpm install --frozen-lockfile
pnpm sync-skills -- --global --targets all
```

### Optional: Add Convenience Scripts to Your Host `package.json`

```json
{
  "scripts": {
    "skills:sync": "pnpm --dir .context-factory install --frozen-lockfile && node .context-factory/scripts/sync-skills.ts --targets codex,claude",
    "skills:validate": "node .context-factory/scripts/validate.ts --strict"
  }
}
```

### Optional: Point `AGENTS.md` / `CLAUDE.md` to the Submodule

Add a short pointer in your host repo's root `AGENTS.md` or `CLAUDE.md` (avoid copying rules into it to prevent context bloat):

```markdown
## Engineering Context

- Rules & principles: `.context-factory/.rules/typescript/` and `.context-factory/.principles/`
- Workflow: start features with `/context` (`context -> grill-with-docs -> adr -> plan -> execute -> test -> review -> ship`)
- Refactoring: use `/refactor` for rule- and principle-backed TypeScript modularization
```

---

## 3. Feature Development Workflow

Once synced, invoke skills directly in your IDE or CLI agent using `/` or `$`:

```text
Pre-Plan (Interactive ⏸):  /context (draft) ──► /grill-with-docs (grilling ⏸) ──► /adr (proposed ⏸ → accepted) ──► /context (ready ⏸) ──► /plan (branch + phases ⏸)
Post-Plan (Autonomous):    /execute (Phase 01 → N) ──► /test (adversarial E2E) ──► /review (rules/principles + fix) ──► /ship (docs + commit + push task_branch)
```

| Skill              | When to Call                                                                                          | Output in Your Project                                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `/context`         | Starting a new feature or change (`pm-agent` primary owner)                                           | `docs/context/CONTEXT-MAP.md` & `docs/context/<feature>-<date>/CONTEXT.md` (`grill_status: pending`)            |
| `/grill-with-docs` | Triggered automatically by `context` with stop-and-wait Q&A (`architect-agent`)                       | Sharpened `CONTEXT.md` (`grill_status: completed`) + optional `docs/context/<feature>-<date>/docs/glossary.md`  |
| `/adr`             | Material architectural fork requiring a 1-3-1 tradeoff record (`architect-agent`, collab: `pm-agent`) | `docs/adr/ADR-NNNN-<slug>.md` (`proposed` → user approval → `accepted`, synced as a 1-line link)                |
| `/plan`            | Triggered once `CONTEXT.md` is `status: ready` and `grill_status !== pending`                         | New Git branch (`<type>/<NNN>-<slug>`) + `docs/tasks/<NNN>-<feature>-<date>/TASK.md` & `01-*.md`                |
| `/execute`         | Auto-triggered on `TASK.md` approval (continuous Phase 01 → N, zero inter-phase nudges)               | Completed phases on `task_branch` with targeted per-phase verification and 3-attempt circuit-breaker            |
| `/test`            | Auto-chained after Phase N (or standalone `/test`)                                                    | Clean affected-module & failure-seeking E2E tests (failing tests = signal; never weaken assertions)             |
| `/review`          | Auto-chained after `test` (or standalone `/review`)                                                   | Bugs, `.rules/typescript/`, `.principles/`, modularity & `DESIGN.md` violations auto-fixed + re-tested          |
| `/ship`            | Auto-chained after `review` passes (or standalone `/ship`)                                            | Host-first API/feature docs (`.templates/FEATURE-DOC.md`), Conventional Commit(s) & `origin/<task_branch>` push |
| `/refactor`        | Modularizing controllers, services, data layers, hooks, or UI                                         | Clean, contract-preserving extraction aligned with `.rules/typescript/` & `.principles/`                        |
| `/ui-ux`           | Auditing mood boards, creating root `DESIGN.md`, and anti-slop UI reviews                             | Repo-root `DESIGN.md` + token-compliant web/mobile components (`ui-ux-agent`)                                   |

- **Interactive pre-plan gates (`⏸`), autonomous post-plan delivery:** `context → grill-with-docs → adr → plan` pauses at every `⏸` gate so deliverables and decisions are aligned upfront. Approving `TASK.md` launches continuous `execute → test → review → ship` on `task_branch` (stopping only on circuit-breaker triggers: 3 failed fix attempts, unapproved architectural fork/product edge case, or branch/secret hygiene violation).
- **Explicit user opt-out fast path:** Skipping `grill-with-docs` (`grill_status: user-opted-out`) is allowed **only** when the user explicitly opts out and zero blocking unknowns or architectural forks exist, still pausing at Ready Gate before `plan`.
- **Token efficiency:** Artifacts stay link-based (`CONTEXT-MAP.md` ≤ 60 lines, `CONTEXT.md` ≤ 120 lines, `ADR` ≤ 80 lines, `TASK.md` ≤ 70 lines) so agents never waste tokens re-reading prose.

---

## 4. Maintenance Scripts & Automated Checks

Inside `typescript-context-factory`, run scripts directly with zero build step (also enforced automatically in GitHub Actions on every push/PR and via the daily maintenance cron):

```bash
pnpm typecheck                                    # Type-check scripts/ (tsc --noEmit)
pnpm validate:strict                              # Validate schemas, skills, agents, evals & cross-refs
pnpm check:staleness                              # Flag expired reviewAfter dates & stalled CONTEXT.md briefs
pnpm sync-skills -- --targets codex,claude        # Export flat skills into client discovery folders
pnpm format:check                                 # Verify Prettier formatting across .ts, .md, and .json
```

---

## 5. Updating the Submodule

Pull the latest rules, principles, templates, and skills from upstream and re-sync exported skills:

```bash
git submodule update --remote --merge .context-factory
pnpm --dir .context-factory install --frozen-lockfile
node .context-factory/scripts/sync-skills.ts --targets codex,claude
git add .context-factory
git commit -m "chore(deps): update typescript-context-factory submodule"
```

---

## 6. Troubleshooting

- **`.context-factory/` is empty after cloning:** Run `git submodule update --init --recursive`.
- **Skills don't appear under `/` or `$`:** Re-run `sync-skills.ts` for your client target (e.g., `--targets claude,codex`) and restart your IDE/CLI session so it re-indexes `SKILL.md` frontmatter.
- **Changes to skills aren't reflected after updating the submodule:** Re-run `node .context-factory/scripts/sync-skills.ts --targets ...` to refresh exported copies and rewritten links.
- **`plan` stops before creating a branch:** Commit or stash unrelated dirty changes first, or confirm `CONTEXT.md` has reached `status: ready` with `grill_status !== pending`.
- **Verify factory health anytime:** Run `node .context-factory/scripts/validate.ts --strict` and `node .context-factory/scripts/check-staleness.ts`.
