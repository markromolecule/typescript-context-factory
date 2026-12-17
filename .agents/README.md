---
title: Agents Index
type: index
tags: [agents, prompts, context-engineering]
---

# Agents

Role-specific agent definitions organized one directory per agent:

```text
.agents/
└── <agent-name>/
    ├── AGENT.md                        # Frontmatter validated by schemas/agent.schema.json
    └── prompts/
        ├── system-prompt.md            # Core agent system instructions
        └── subagent-invocation.md      # Delegation / invocation template
```

## Registered Agents

- [`architect-agent`](./architect-agent/AGENT.md) — Staff Software Architect Agent (`context`, `grill-with-docs`, `adr`, `plan`, `refactor`)
- [`pm-agent`](./pm-agent/AGENT.md) — Product & Context Discovery Agent (`context`, `grill-with-docs`, `adr`, `plan`)
- [`ui-ux-agent`](./ui-ux-agent/AGENT.md) — UI/UX & Design Engineering Agent (`ui-ux`)
