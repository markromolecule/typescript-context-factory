# TypeScript Context Factory — Usage Guide

This guide explains how to integrate [`typescript-context-factory`](https://github.com/markromolecule/typescript-context-factory.git) as a **Git submodule** into your TypeScript application repository, expose its skills to AI coding agents (Claude Code, Codex, Cursor, Antigravity, Gemini CLI), and run the end-to-end feature workflow.

## Prerequisites

- **Git** (with submodule support)
- **Node.js `>= 22.0.0`**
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

## 2. Build the CLI & Expose Skills (`/` and `@`)

Install dependencies and build the factory CLI inside `.context-factory/`:

```bash
pnpm --dir .context-factory install --frozen-lockfile
pnpm --dir .context-factory build
```

Then expose the canonical skills (`context`, `grill-with-docs`, `adr`, `plan`, `refactor`, `ui-ux`) to the AI tools you use:

### Option A — Project-Scoped Install (Recommended for Teams)

Run from your host repository root:

```bash
# Preview planned writes first
node .context-factory/dist/cli/index.js install --targets codex,claude --dry-run

# Install for Codex (.agents/skills/) and Claude Code (.claude/skills/)
node .context-factory/dist/cli/index.js install --targets codex,claude

# Or install for all supported clients (codex, claude, cursor, antigravity, gemini)
node .context-factory/dist/cli/index.js install --targets all
```

`install` exports flat skill folders and automatically rewrites relative Markdown links so every reference to `.rules/`, `.principles/`, `.templates/`, `.agents/`, and sibling skills resolves accurately inside your project.

| Target        | Project Discovery Path | Global (`--global`) Path        |
| ------------- | ---------------------- | ------------------------------- |
| `codex`       | `.agents/skills/`      | `~/.agents/skills/`             |
| `claude`      | `.claude/skills/`      | `~/.claude/skills/`             |
| `cursor`      | `.cursor/skills/`      | `~/.cursor/skills/`             |
| `antigravity` | `.agents/skills/`      | `~/.gemini/antigravity/skills/` |
| `gemini`      | `.gemini/skills/`      | `~/.gemini/skills/`             |

### Option B — Global CLI & Skills (Works Across Every Repo)

Link the `ctx` (or `tcf`) binary once globally on your machine:

```bash
pnpm --dir .context-factory link --global
ctx install --global --targets all
ctx doctor
```

### Optional: Add Convenience Scripts to Your Host `package.json`

```json
{
  "scripts": {
    "ctx": "node .context-factory/dist/cli/index.js",
    "ctx:setup": "pnpm --dir .context-factory install --frozen-lockfile && pnpm --dir .context-factory build && node .context-factory/dist/cli/index.js install --targets codex,claude",
    "ctx:doctor": "node .context-factory/dist/cli/index.js doctor"
  }
}
```

### Optional: Point `AGENTS.md` / `CLAUDE.md` to the Submodule

Add a short pointer in your host repo's root `AGENTS.md` or `CLAUDE.md` (avoid copying rules into it to prevent context bloat):

```markdown
## Engineering Context

- Rules & principles: `.context-factory/.rules/typescript/` and `.context-factory/.principles/`
- Workflow: start features with `/context` (`context -> grill-with-docs -> adr -> plan`)
- Refactoring: use `/refactor` for rule- and principle-backed TypeScript modularization
```

---

## 3. Feature Development Workflow

Once installed, invoke skills directly in your IDE or CLI agent using `/` or `$`:

```text
/context (draft) ──► /grill-with-docs (grilling ⏸) ──► /adr (proposed ⏸ → accepted) ──► /context (ready ⏸) ──► /plan (branch + phases ⏸)
```

| Skill              | When to Call                                                                                          | Output in Your Project                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `/context`         | Starting a new feature or change (`pm-agent` primary owner)                                           | `docs/context/CONTEXT-MAP.md` & `docs/context/<feature>-<date>/CONTEXT.md` (`grill_status: pending`)           |
| `/grill-with-docs` | Triggered automatically by `context` with stop-and-wait Q&A (`architect-agent`)                       | Sharpened `CONTEXT.md` (`grill_status: completed`) + optional `docs/context/<feature>-<date>/docs/glossary.md` |
| `/adr`             | Material architectural fork requiring a 1-3-1 tradeoff record (`architect-agent`, collab: `pm-agent`) | `docs/adr/ADR-NNNN-<slug>.md` (`proposed` → user approval → `accepted`, synced as a 1-line link)               |
| `/plan`            | Triggered once `CONTEXT.md` is `status: ready` and `grill_status !== pending`                         | New Git branch (`<type>/<NNN>-<slug>`) + `docs/tasks/<NNN>-<feature>-<date>/TASK.md` & `01-*.md`               |
| `/refactor`        | Modularizing controllers, services, data layers, hooks, or UI                                         | Clean, contract-preserving extraction aligned with `.rules/typescript/` & `.principles/`                       |
| `/ui-ux`           | Auditing mood boards, creating root `DESIGN.md`, and anti-slop UI reviews                             | Repo-root `DESIGN.md` + token-compliant web/mobile components (`ui-ux-agent`)                                  |

- **Mandatory grilling & stop-and-wait gates (`⏸`):** `context` always runs `grill-with-docs` by default and pauses for user replies at every `⏸` gate (grilling Q&A, ADR approval, Ready Gate confirmation, and plan approval).
- **Explicit user opt-out fast path:** Skipping `grill-with-docs` (`grill_status: user-opted-out`) is allowed **only** when the user explicitly opts out and zero blocking unknowns or architectural forks exist, still pausing at Ready Gate before `plan`.
- **Token efficiency:** Artifacts stay link-based (`CONTEXT-MAP.md` ≤ 60 lines, `CONTEXT.md` ≤ 120 lines, `ADR` ≤ 80 lines, `TASK.md` ≤ 70 lines) so agents never waste tokens re-reading prose.

---

## 4. CLI Quick Reference

Run `ctx --help` or `ctx <command> --help` (or `pnpm ctx -- --help` via your host script):

```bash
ctx --help                                   # Show all commands
ctx install --help                           # Show install flags & targets
ctx list skills                              # List skills, rules, principles, agents, templates, or evals
ctx list rules --json                        # Machine-readable catalog output
ctx show rule controllers-and-routes         # Print a specific rule, principle, skill, or template
ctx scaffold context order-webhooks          # Stamp docs/context/CONTEXT-MAP.md & CONTEXT.md (0 LLM tokens)
ctx scaffold adr webhook-queue               # Stamp next numbered docs/adr/ADR-NNNN-*.md
ctx scaffold task order-webhooks             # Stamp next numbered docs/tasks/NNN-*/TASK.md & 01-*.md
ctx validate [--strict]                      # Validate factory schemas, skills, evals & cross-refs
ctx doctor                                   # Verify factory health and installed agent targets
```

---

## 5. Updating the Submodule

Pull the latest rules, principles, templates, and skills from upstream, rebuild, and re-sync exported skills:

```bash
git submodule update --remote --merge .context-factory
pnpm --dir .context-factory install --frozen-lockfile
pnpm --dir .context-factory build
node .context-factory/dist/cli/index.js install --targets codex,claude
git add .context-factory
git commit -m "chore(deps): update typescript-context-factory submodule"
```

---

## 6. Troubleshooting

- **`.context-factory/` is empty after cloning:** Run `git submodule update --init --recursive`.
- **Skills don't appear under `/` or `$`:** Re-run `install` for your client target (e.g., `--targets claude,codex`) and restart your IDE/CLI session so it re-indexes `SKILL.md` frontmatter.
- **Changes to skills aren't reflected after updating the submodule:** Rebuild (`pnpm --dir .context-factory build`) and re-run `install` to refresh exported copies and rewritten links.
- **`plan` stops before creating a branch:** Commit or stash unrelated dirty changes first, or confirm `CONTEXT.md` has reached `status: ready`.
- **Verify setup health anytime:** Run `ctx doctor` (or `node .context-factory/dist/cli/index.js doctor`).
