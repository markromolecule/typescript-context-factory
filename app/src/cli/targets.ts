import os from "node:os";
import path from "node:path";

export type AgentTargetId =
  "codex" | "claude" | "cursor" | "antigravity" | "gemini";

export interface AgentTarget {
  readonly id: AgentTargetId;
  readonly label: string;
  readonly projectSkillsDir: string;
  readonly globalSkillsDir: string;
}

/**
 * Supported AI client discovery directories (project-local and global `~`).
 */
export const AGENT_TARGETS: Readonly<Record<AgentTargetId, AgentTarget>> = {
  codex: {
    id: "codex",
    label: "Codex / Agent Skills Standard",
    projectSkillsDir: ".agents/skills",
    globalSkillsDir: path.join(".agents", "skills"),
  },
  claude: {
    id: "claude",
    label: "Claude Code",
    projectSkillsDir: ".claude/skills",
    globalSkillsDir: path.join(".claude", "skills"),
  },
  cursor: {
    id: "cursor",
    label: "Cursor",
    projectSkillsDir: ".cursor/skills",
    globalSkillsDir: path.join(".cursor", "skills"),
  },
  antigravity: {
    id: "antigravity",
    label: "Antigravity",
    projectSkillsDir: ".agents/skills",
    globalSkillsDir: path.join(".gemini", "antigravity", "skills"),
  },
  gemini: {
    id: "gemini",
    label: "Gemini CLI",
    projectSkillsDir: ".gemini/skills",
    globalSkillsDir: path.join(".gemini", "skills"),
  },
};

export const ALL_TARGET_IDS = Object.keys(AGENT_TARGETS) as AgentTargetId[];

/**
 * Parses a comma-separated `--targets` CLI flag (`codex,claude` or `all`)
 * into deduplicated `AgentTarget` entries, throwing on unknown target names.
 */
export function parseTargetList(raw: string): AgentTarget[] {
  const tokens = raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item.length > 0);

  if (tokens.includes("all")) {
    return ALL_TARGET_IDS.map((id) => AGENT_TARGETS[id]);
  }

  const selected: AgentTarget[] = [];
  const seen = new Set<AgentTargetId>();

  for (const token of tokens) {
    if (!(token in AGENT_TARGETS)) {
      throw new Error(
        `Unknown target "${token}". Valid targets: ${ALL_TARGET_IDS.join(", ")}, all.`,
      );
    }
    const id = token as AgentTargetId;
    if (!seen.has(id)) {
      seen.add(id);
      selected.push(AGENT_TARGETS[id]);
    }
  }

  return selected;
}

/**
 * Computes the destination skills folder for `target`, choosing either the
 * user's home directory (`--global`) or the active repository (`cwd`).
 */
export function resolveTargetSkillsDir(
  target: AgentTarget,
  globalInstall: boolean,
  cwd: string,
): string {
  return globalInstall
    ? path.join(os.homedir(), target.globalSkillsDir)
    : path.resolve(cwd, target.projectSkillsDir);
}
