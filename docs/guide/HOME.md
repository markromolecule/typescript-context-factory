# TypeScript Context Factory — Developer Guides Hub

Welcome! The primary way to use `typescript-context-factory` is to mount it as a **Git submodule at the top of your TypeScript repository** (`.context-factory/`), sync its skills into your AI coding tools, and ship features with consistent principles, rules, and agents.

## 60-Second Submodule Quickstart

Run these commands from the **root of your application repository** (requires Git, Node.js `>= 22.18.0`, and `pnpm`):

```bash
# 1. Mount the factory as a top-level Git submodule
git submodule add https://github.com/markromolecule/typescript-context-factory.git .context-factory
git submodule update --init --recursive

# 2. Install submodule runtime deps (zero build step)
pnpm --dir .context-factory install --frozen-lockfile

# 3. Export skills to your AI coding clients (codex, claude, cursor, antigravity, gemini, or all)
node .context-factory/scripts/sync-skills.ts --targets codex,claude
```

Then start your next feature in your AI client by running `/context`.

---

## Choose a Guide

| Guide                                                                                                            | Read This When You Want To…                                                                                                                            |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [**1. Submodule Setup (`submodule-setup.md`)**](./submodule-setup.md)                                            | Add `.context-factory/` to your repo, sync skills to Claude/Codex/Cursor/Antigravity/Gemini, onboard teammates, pull updates, or troubleshoot          |
| [**2. Feature Workflow (`workflow-guide.md`)**](./workflow-guide.md)                                             | Run the end-to-end delivery loop (`/context → /grill-with-docs → /adr → /plan → /execute → /test → /review → /ship`) across all 5 agents and 10 skills |
| [**3. Architecture & Relationships (`architecture-and-relationships.md`)**](./architecture-and-relationships.md) | Understand how principles, rules, agents, skills, templates, evals, schemas, scripts, and GitHub Actions connect                                       |
| [**4. Maintenance & Contributing (`maintenance.md`)**](./maintenance.md)                                         | Run local validators, add new rules/skills/agents without breaking links, or understand CI and daily staleness checks                                  |

---

## Connected Repository Hubs

- **Repository Overview:** [Root `README.md`](../../README.md)
- **All Documentation Hubs:** [`docs/README.md`](../README.md) ([`adr/`](../adr/README.md) · [`context/`](../context/README.md) · [`tasks/`](../tasks/README.md))
- **Core Context Assets:** [`.principles/`](../../.principles/README.md) · [`.rules/`](../../.rules/README.md) · [`.agents/`](../../.agents/README.md) · [`.skills/`](../../.skills/README.md) · [`.templates/`](../../.templates/README.md)
- **Quality & Automation:** [`.evals/`](../../.evals/README.md) · [`schemas/`](../../schemas/README.md) · [`scripts/`](../../scripts/README.md) · [`.github/`](../../.github/README.md)
