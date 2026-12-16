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

- [`architect-agent`](./architect-agent/AGENT.md) — Staff Software Architect Agent (`grill-with-docs`, `adr`, `plan`, `refactor`)
- [`pm-agent`](./pm-agent/AGENT.md) — Product & Context Discovery Agent (`context`, `grill-with-docs`)
- [`ux-agent`](./ux-agent/AGENT.md) — UX & Design System Agent
