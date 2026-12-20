import type { DocumentValidationResult } from "../types/validation.ts";
import { recordValidationFinding } from "./readme-link-integrity.ts";

/**
 * Enforces bidirectional consistency between `agents/<name>/AGENT.md`
 * (`skills` and `consultedSkills`) and `skills/` (`SKILL.md` agent links).
 */
export function validateAgentSkillCrossReferences(
  documents: DocumentValidationResult[],
  agentSkills: ReadonlyMap<string, ReadonlySet<string>>,
  agentConsultedSkills: ReadonlyMap<string, ReadonlySet<string>>,
  skillAgents: ReadonlyMap<string, ReadonlySet<string>>,
): void {
  const docsByPath = new Map(documents.map((doc) => [doc.filePath, doc]));
  const allAgentPaths = new Set([
    ...agentSkills.keys(),
    ...agentConsultedSkills.keys(),
  ]);

  for (const agentPath of allAgentPaths) {
    const doc = docsByPath.get(agentPath);
    if (doc === undefined) {
      continue;
    }

    const owned = agentSkills.get(agentPath) ?? new Set<string>();
    const consulted = agentConsultedSkills.get(agentPath) ?? new Set<string>();

    for (const skillPath of owned) {
      if (consulted.has(skillPath)) {
        recordValidationFinding(
          doc,
          "/consultedSkills",
          `Skill "${skillPath}" cannot be listed in both skills and consultedSkills.`,
        );
      }
      const referencedAgents = skillAgents.get(skillPath);
      if (referencedAgents === undefined) {
        recordValidationFinding(
          doc,
          "/skills",
          `Referenced skill "${skillPath}" does not exist.`,
        );
      } else if (!referencedAgents.has(agentPath)) {
        recordValidationFinding(
          doc,
          "/skills",
          `Referenced skill "${skillPath}" does not link back to "${agentPath}".`,
        );
      }
    }

    for (const skillPath of consulted) {
      const referencedAgents = skillAgents.get(skillPath);
      if (referencedAgents === undefined) {
        recordValidationFinding(
          doc,
          "/consultedSkills",
          `Referenced consulted skill "${skillPath}" does not exist.`,
        );
      } else if (!referencedAgents.has(agentPath)) {
        recordValidationFinding(
          doc,
          "/consultedSkills",
          `Referenced consulted skill "${skillPath}" does not link back to "${agentPath}".`,
        );
      }
    }
  }

  for (const [skillPath, agents] of skillAgents) {
    const doc = docsByPath.get(skillPath);
    if (doc === undefined) {
      continue;
    }

    for (const agentPath of agents) {
      if (!allAgentPaths.has(agentPath)) {
        recordValidationFinding(
          doc,
          "/agents",
          `Linked agent "${agentPath}" does not exist.`,
        );
        continue;
      }

      const owned = agentSkills.get(agentPath);
      const consulted = agentConsultedSkills.get(agentPath);
      const declared =
        (owned?.has(skillPath) ?? false) ||
        (consulted?.has(skillPath) ?? false);
      if (!declared) {
        recordValidationFinding(
          doc,
          "/agents",
          `Linked agent "${agentPath}" does not list "${skillPath}" in skills or consultedSkills.`,
        );
      }
    }
  }
}

/**
 * Ensures every registered rule under `rules/` is owned or enforced by at
 * least one agent in `agents/<name>/AGENT.md` (`rules:`), preventing orphaned rules.
 */
export function validateAgentRuleCoverage(
  documents: DocumentValidationResult[],
  allRulePaths: ReadonlySet<string>,
  agentRules: ReadonlyMap<string, ReadonlySet<string>>,
): void {
  const docsByPath = new Map(documents.map((doc) => [doc.filePath, doc]));
  const coveredRules = new Set<string>();

  for (const rules of agentRules.values()) {
    for (const rulePath of rules) {
      coveredRules.add(rulePath);
    }
  }

  for (const rulePath of allRulePaths) {
    if (!coveredRules.has(rulePath)) {
      const doc = docsByPath.get(rulePath);
      if (doc !== undefined) {
        recordValidationFinding(
          doc,
          "/coverage",
          `Orphaned rule "${rulePath}" is not referenced in any agent's rules list.`,
        );
      }
    }
  }
}
