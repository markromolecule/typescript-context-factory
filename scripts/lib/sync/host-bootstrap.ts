import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { AgentTarget } from "../targets.ts";
import { pathExists, toPosix } from "../utils/fs.ts";
import { syncSkills, type SyncSkillsSummary } from "./skill-sync.ts";

export const HOST_BLOCK_START = "<!-- context-factory:start -->";
export const HOST_BLOCK_END = "<!-- context-factory:end -->";

export type FileAction = "created" | "updated" | "unchanged" | "skipped";

export interface BootstrapHostOptions {
  readonly factoryRoot: string;
  readonly hostRoot: string;
  readonly targets: readonly AgentTarget[];
  readonly dryRun?: boolean;
  readonly log?: (line: string) => void;
}

export interface BootstrapHostResult {
  readonly factoryRelPath: string;
  readonly skills: SyncSkillsSummary;
  readonly agentsMd: FileAction;
  readonly claudeMd: FileAction;
  readonly warnings: readonly string[];
}

export function renderHostAgentsBlock(factoryRelPath: string): string {
  return [
    HOST_BLOCK_START,
    `## Engineering Context (\`${factoryRelPath}/\`)`,
    "",
    "### Intent Classification Gate (Check Before Editing Any File)",
    "",
    "1. **Q&A, Discussion, or Goal Alignment** → Strictly read-only. Answer concisely, align on options, and ask whether to start `/context` when ready.",
    "2. **Features, Behavior, Architecture, or Multi-File Changes** → Mandatory `/context` entry (`context → grill-with-docs ⏸ → adr ⏸ → plan ⏸ → execute → test → review → ship`). Never edit `main` directly.",
    "3. **Trivial Fix or Explicit Override** → Allowed directly only when explicitly requested or confirmed; escalate to `/context` if scope expands.",
    "",
    "### Automated Agent Scripts (Run Automatically In-Flow)",
    "",
    `- **Resolve & read rules first:** \`node ${factoryRelPath}/scripts/resolve-context.ts --layers <ui,hooks,api,database>\` (pre-file) or \`--files <csv>\` / \`--diff main\`, then read every matched \`rules/typescript/\` file before writing code.`,
    `- **Mechanical workflow gates:** \`node ${factoryRelPath}/scripts/check-gates.ts --gate <pre-plan|pre-execute|pre-ship>\`.`,
    `- **Archive shipped contexts at \`/ship\`:** \`node ${factoryRelPath}/scripts/archive-context.ts --context <CONTEXT.md> --status shipped\`.`,
    `- **UI & refactoring:** Run \`/ui-ux\` for repo-root \`DESIGN.md\`; use \`/refactor\` for contract-preserving modularization.`,
    HOST_BLOCK_END,
  ].join("\n");
}

function upsertManagedBlock(existing: string, block: string): string {
  const normalized = existing.replace(/\r\n/g, "\n");
  const startIdx = normalized.indexOf(HOST_BLOCK_START);
  const endIdx = normalized.indexOf(HOST_BLOCK_END);

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const before = normalized.slice(0, startIdx);
    const after = normalized.slice(endIdx + HOST_BLOCK_END.length);
    return `${before}${block}${after}`;
  }

  return `${normalized.trimEnd()}\n\n${block}\n`;
}

/**
 * Idempotently wires a host repository to the mounted factory submodule:
 * syncs skills into AI client folders and safely creates or updates a marked
 * `AGENTS.md` section + `@AGENTS.md` pointer in `CLAUDE.md` without overwriting
 * custom host instructions.
 */
export async function bootstrapHostRepository(
  options: BootstrapHostOptions,
): Promise<BootstrapHostResult> {
  const dryRun = options.dryRun ?? false;
  const log = options.log ?? (() => {});
  const resolvedFactory = path.resolve(options.factoryRoot);
  const resolvedHost = path.resolve(options.hostRoot);

  if (resolvedFactory === resolvedHost) {
    throw new Error(
      "bootstrap-host.ts must be run from a host repository root, not inside typescript-context-factory itself.",
    );
  }

  const rel = toPosix(path.relative(resolvedHost, resolvedFactory));
  const factoryRelPath =
    rel.length === 0 || rel.startsWith("..") || path.isAbsolute(rel)
      ? toPosix(resolvedFactory)
      : rel;

  const skills = await syncSkills({
    factoryRoot: resolvedFactory,
    cwd: resolvedHost,
    targets: options.targets,
    global: false,
    clean: true,
    dryRun,
    log,
  });

  const warnings: string[] = [];
  const agentsMdPath = path.join(resolvedHost, "AGENTS.md");
  const managedBlock = renderHostAgentsBlock(factoryRelPath);
  let agentsMd: FileAction = "unchanged";

  if (!(await pathExists(agentsMdPath))) {
    const content = `# Agent Instructions\n\n${managedBlock}\n`;
    agentsMd = "created";
    if (!dryRun) {
      await writeFile(agentsMdPath, content, "utf8");
    }
  } else {
    const existing = (await readFile(agentsMdPath, "utf8")).replace(
      /\r\n/g,
      "\n",
    );
    const updated = upsertManagedBlock(existing, managedBlock);
    if (updated !== existing) {
      agentsMd = "updated";
      if (!dryRun) {
        await writeFile(agentsMdPath, updated, "utf8");
      }
    }
  }

  const claudeMdPath = path.join(resolvedHost, "CLAUDE.md");
  let claudeMd: FileAction = "unchanged";

  if (!(await pathExists(claudeMdPath))) {
    claudeMd = "created";
    if (!dryRun) {
      await writeFile(claudeMdPath, "@AGENTS.md\n", "utf8");
    }
  } else {
    const existing = await readFile(claudeMdPath, "utf8");
    if (!existing.includes("@AGENTS.md")) {
      claudeMd = "skipped";
      warnings.push(
        "Existing CLAUDE.md does not import @AGENTS.md; left untouched to preserve custom instructions.",
      );
    }
  }

  return {
    factoryRelPath,
    skills,
    agentsMd,
    claudeMd,
    warnings,
  };
}
