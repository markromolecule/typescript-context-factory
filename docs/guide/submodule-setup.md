# Git Submodule Setup Guide

Add `typescript-context-factory` as a **Git submodule at the top of your TypeScript repository** so your whole team and every AI coding agent share the exact same versioned principles, rules, agents, skills, and templates.

> **Navigation:** [Guides Hub (`README.md`)](./README.md) · [Workflow Guide](./workflow-guide.md) · [Architecture & Relationships](./architecture-and-relationships.md) · [Maintenance](./maintenance.md)

## Prerequisites

- **Git** (with submodule support)
- **Node.js `>= 22.18.0`** (runs TypeScript scripts directly with zero build step)
- **pnpm** (via `corepack enable` or standalone install)

---

## 1. Add the Submodule at Your Repo Root

From the **root of your application repository**, add the factory under `.context-factory/`:

```bash
git submodule add https://github.com/markromolecule/typescript-context-harness.git .context-factory
git submodule update --init --recursive
```

Commit `.gitmodules` and the pinned submodule pointer:

```bash
git add .gitmodules .context-factory
git commit -m "chore: add typescript-context-factory submodule"
```

> **Custom mount paths work too:** `.context-factory/` is the recommended default so it stays out of your app's `src/` tree, but [`scripts/lib/utils/paths.ts`](../../scripts/lib/utils/paths.ts) resolves the factory root automatically if you mount it under another top-level folder name.

---

## 2. Install Submodule Dependencies

Install runtime dependencies inside the submodule (zero build step required):

```bash
pnpm --dir .context-factory install --frozen-lockfile
```

---

## 3. Bootstrap Your Host Repo (One Command — Recommended)

From your **host repository root**, run [`scripts/bootstrap-host.ts`](../../scripts/bootstrap-host.ts) (or let your AI agent run it once). It syncs all 10 skills with portable links, cleans stale managed copies, and safely wires a marked `AGENTS.md` block + `@AGENTS.md` `CLAUDE.md` pointer without overwriting custom host instructions:

```bash
# Preview changes without writing to disk
node .context-factory/scripts/bootstrap-host.ts --targets codex,claude --dry-run

# Sync skills + wire AGENTS.md / CLAUDE.md pointers
node .context-factory/scripts/bootstrap-host.ts --targets codex,claude
```

To sync **only** skills (without touching `AGENTS.md`/`CLAUDE.md`), use [`scripts/sync-skills.ts`](../../scripts/sync-skills.ts):

### Option A — Project-Scoped Sync (Recommended for Teams)

Run from your **host repository root**:

```bash
# 1. Preview planned writes without modifying disk
node .context-factory/scripts/sync-skills.ts --targets codex,claude --dry-run

# 2. Sync for Codex / Antigravity (.agents/skills/) and Claude Code (.claude/skills/)
node .context-factory/scripts/sync-skills.ts --targets codex,claude --clean

# Or sync for every supported AI client at once
node .context-factory/scripts/sync-skills.ts --targets all
```

| Target        | Project Discovery Path | Global (`--global`) Path        |
| ------------- | ---------------------- | ------------------------------- |
| `codex`       | `.agents/skills/`      | `~/.agents/skills/`             |
| `claude`      | `.claude/skills/`      | `~/.claude/skills/`             |
| `cursor`      | `.cursor/skills/`      | `~/.cursor/skills/`             |
| `antigravity` | `.agents/skills/`      | `~/.gemini/antigravity/skills/` |
| `gemini`      | `.gemini/skills/`      | `~/.gemini/skills/`             |

### Option B — Global Sync (One-Time Across All Repos)

Run once from a local clone or submodule:

```bash
node .context-factory/scripts/sync-skills.ts --global --targets all
```

---

## 4. Wire Your Host Repository (Optional, Recommended)

### Add Convenience Scripts to Your Host `package.json`

```json
{
  "scripts": {
    "skills:sync": "pnpm --dir .context-factory install --frozen-lockfile && node .context-factory/scripts/sync-skills.ts --targets codex,claude",
    "skills:validate": "node .context-factory/scripts/validate.ts --strict"
  }
}
```

### Add a Lean Intent-Gating `AGENTS.md` + Thin `CLAUDE.md` Pointer

Keep canonical instructions in your host repo's root `AGENTS.md` and import it from `CLAUDE.md` (`@AGENTS.md`) so agents never drift, never duplicate `rules/` prose, and strictly separate Q&A/alignment from `/context`-gated implementation:

**Host `AGENTS.md`:**

```markdown
## Intent Classification Gate (Check Before Editing Any File)

1. **Q&A, Discussion, or Goal Alignment** (questions, tradeoffs, feedback) → **Strictly read-only.** Do not edit files or touch Git state; discuss options and ask whether to start `/context` when ready.
2. **Features, Behavior, Architecture, or Multi-File Changes** → **Mandatory `/context` entry.** Never edit `main` directly; start `/context` (`context → grill-with-docs → adr → plan → execute → test → review → ship`).
3. **Trivial Fix or Explicit Override** (typo, 1-line tweak, explicit bypass) → Allowed directly **only** when explicitly requested or confirmed by the user; escalate to `/context` if scope expands.

## Engineering Context (`.context-factory/`)

- **Resolve & read rules first (before planning or writing TypeScript):** Run `node .context-factory/scripts/resolve-context.ts --layers <ui,hooks,api,database>` (before files exist) or `--files <csv>` / `--diff main` (for existing files), then read every matched `rules/typescript/` file before generating code
- Rules & principles: `.context-factory/rules/typescript/` and `.context-factory/principles/`
- UI craft: run `/ui-ux` to create and enforce repo-root `DESIGN.md`
- Refactoring: use `/refactor` for contract-preserving TypeScript modularization
```

**Host `CLAUDE.md`:**

```markdown
@AGENTS.md
```

---

## 5. Team Cloning & Updating the Submodule

### Cloning a Host Repo That Uses the Submodule

```bash
git clone --recurse-submodules <your-project-repo-url>
```

If someone already ran a standard `git clone`, initialize the submodule afterward:

```bash
git submodule update --init --recursive
```

### Pulling Upstream Factory Updates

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
- **Skills do not show up under `/` or `$`:** Re-run `node .context-factory/scripts/sync-skills.ts --targets <your-client>` and restart your IDE/CLI session so it re-indexes `SKILL.md` frontmatter.
- **Updated submodule skills are not reflected:** Re-run `sync-skills.ts` to refresh exported copies and rewritten portable links.
- **`/plan` refuses to create a task branch:** Commit or stash unrelated dirty changes first, or verify `CONTEXT.md` has `status: ready` and `grill_status !== pending`.
- **Check factory health anytime:** Run `node .context-factory/scripts/validate.ts --strict` and `node .context-factory/scripts/check-staleness.ts`.

---

**Next Step:** Learn how the agents and skills work together in the [Feature Workflow Guide](./workflow-guide.md).
