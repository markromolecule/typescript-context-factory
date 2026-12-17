import type { DocumentValidationResult } from "../types/validation.js";

/**
 * Records a validation finding on `doc` and marks the document invalid.
 */
function recordFinding(
  doc: DocumentValidationResult,
  instancePath: string,
  message: string,
): void {
  doc.findings.push({ instancePath, message });
  doc.valid = false;
}

/**
 * Enforces bidirectional consistency between `.principles/` (`appliesTo`)
 * and `.rules/typescript/` (`principles`):
 * - Every principle referenced by a TypeScript rule must exist and list that rule.
 * - Every TypeScript rule listed by a principle must exist and list that principle.
 */
export function validatePrincipleRuleCrossReferences(
  documents: DocumentValidationResult[],
  principleAppliesTo: ReadonlyMap<string, ReadonlySet<string>>,
  rulePrinciples: ReadonlyMap<string, ReadonlySet<string>>,
): void {
  const docsByPath = new Map(documents.map((doc) => [doc.filePath, doc]));

  // Rule -> Principle check.
  for (const [rulePath, principles] of rulePrinciples) {
    const doc = docsByPath.get(rulePath);
    if (doc === undefined) {
      continue;
    }

    for (const principlePath of principles) {
      const principleTargets = principleAppliesTo.get(principlePath);
      if (principleTargets === undefined) {
        recordFinding(
          doc,
          "/principles",
          `Referenced principle "${principlePath}" does not exist.`,
        );
      } else if (!principleTargets.has(rulePath)) {
        recordFinding(
          doc,
          "/principles",
          `Referenced principle "${principlePath}" does not list "${rulePath}" in appliesTo.`,
        );
      }
    }
  }

  // Principle -> Rule check (scoped to TypeScript rules).
  for (const [principlePath, rulePaths] of principleAppliesTo) {
    const doc = docsByPath.get(principlePath);
    if (doc === undefined) {
      continue;
    }

    for (const rulePath of rulePaths) {
      if (!rulePath.startsWith(".rules/typescript/")) {
        continue;
      }
      const referencedPrinciples = rulePrinciples.get(rulePath);
      if (referencedPrinciples === undefined) {
        recordFinding(
          doc,
          "/appliesTo",
          `Referenced rule "${rulePath}" does not exist.`,
        );
      } else if (!referencedPrinciples.has(principlePath)) {
        recordFinding(
          doc,
          "/appliesTo",
          `Referenced rule "${rulePath}" does not list "${principlePath}" in principles.`,
        );
      }
    }
  }
}

/**
 * Enforces bidirectional consistency between `.agents/<name>/AGENT.md` (`skills`)
 * and `.skills/` (`SKILL.md` agent links):
 * - Every skill listed by an agent must exist and link back to that agent.
 * - Every agent linked by a skill must exist and declare that skill in `skills`.
 */
export function validateAgentSkillCrossReferences(
  documents: DocumentValidationResult[],
  agentSkills: ReadonlyMap<string, ReadonlySet<string>>,
  skillAgents: ReadonlyMap<string, ReadonlySet<string>>,
): void {
  const docsByPath = new Map(documents.map((doc) => [doc.filePath, doc]));

  // Agent -> Skill check.
  for (const [agentPath, skills] of agentSkills) {
    const doc = docsByPath.get(agentPath);
    if (doc === undefined) {
      continue;
    }

    for (const skillPath of skills) {
      const referencedAgents = skillAgents.get(skillPath);
      if (referencedAgents === undefined) {
        recordFinding(
          doc,
          "/skills",
          `Referenced skill "${skillPath}" does not exist.`,
        );
      } else if (!referencedAgents.has(agentPath)) {
        recordFinding(
          doc,
          "/skills",
          `Referenced skill "${skillPath}" does not link back to "${agentPath}".`,
        );
      }
    }
  }

  // Skill -> Agent check.
  for (const [skillPath, agents] of skillAgents) {
    const doc = docsByPath.get(skillPath);
    if (doc === undefined) {
      continue;
    }

    for (const agentPath of agents) {
      const referencedSkills = agentSkills.get(agentPath);
      if (referencedSkills === undefined) {
        recordFinding(
          doc,
          "/agents",
          `Linked agent "${agentPath}" does not exist.`,
        );
      } else if (!referencedSkills.has(skillPath)) {
        recordFinding(
          doc,
          "/agents",
          `Linked agent "${agentPath}" does not list "${skillPath}" in skills.`,
        );
      }
    }
  }
}
