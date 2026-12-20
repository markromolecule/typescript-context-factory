---
title: Developer Guides Index
type: index
tags: [docs, guide, submodule, onboarding]
---

# Developer Guides (`docs/guide/`)

Step-by-step onboarding and operational guides for mounting `typescript-context-factory` as a top-level Git submodule in your TypeScript repository, syncing skills to your AI tools, and running the full delivery workflow.

## 60-Second Submodule Quickstart

From the **root of your application repository** (requires Git, Node.js `>= 22.18.0`, and `pnpm`):

```bash
git submodule add https://github.com/markromolecule/typescript-context-factory.git .context-factory
git submodule update --init --recursive
pnpm --dir .context-factory install --frozen-lockfile
node .context-factory/scripts/sync-skills.ts --targets codex,claude
```

Then start your next feature in your AI client by running `/context`.

## Guides

<!-- factory-index:start -->

| Entry                                                                    | Summary                                |
| ------------------------------------------------------------------------ | -------------------------------------- |
| [`architecture-and-relationships.md`](architecture-and-relationships.md) | Architecture & Component Relationships |
| [`maintenance.md`](maintenance.md)                                       | Maintenance & Contributing Guide       |
| [`submodule-setup.md`](submodule-setup.md)                               | Git Submodule Setup Guide              |
| [`workflow-guide.md`](workflow-guide.md)                                 | Feature Delivery Workflow Guide        |

<!-- factory-index:end -->

## Connected To

- **Root Quickstart:** [Repository `README.md`](../../README.md)
- **Parent Hub:** [`docs/README.md`](../README.md)
- **Skills & Sync Script:** [`skills/`](../../skills/README.md) and [`scripts/sync-skills.ts`](../../scripts/sync-skills.ts)
- **Link Validation:** Every relative link across `docs/guide/*.md` is verified automatically by [`index-integrity.ts`](../../scripts/lib/validators/index-integrity.ts).
