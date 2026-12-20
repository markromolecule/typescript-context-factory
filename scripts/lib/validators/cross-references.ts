import type { DocumentValidationResult } from "../types/validation.ts";
import { FACTORY_LAYOUT } from "../config/layout.ts";

const PRINCIPLES_ROOT = `${FACTORY_LAYOUT.roots.principles}/`;
const TYPESCRIPT_RULES_ROOT = `${FACTORY_LAYOUT.roots.rules}/typescript/`;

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
 * Enforces bidirectional consistency between `principles/` (`appliesTo`)
 * and `rules/typescript/` (`principles`):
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
      if (!rulePath.startsWith(TYPESCRIPT_RULES_ROOT)) {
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
 * Enforces parity between YAML frontmatter cross-reference lists and Markdown
 * body links inside `principles/*.md` (`appliesTo`) and `rules/typescript/`
 * (`principles`) so human-readable cross-references never drift from metadata.
 */
export function validatePrincipleRuleBodyParity(
  documents: DocumentValidationResult[],
  principleAppliesTo: ReadonlyMap<string, ReadonlySet<string>>,
  principleBodyLinks: ReadonlyMap<string, ReadonlySet<string>>,
  rulePrinciples: ReadonlyMap<string, ReadonlySet<string>>,
  ruleBodyLinks: ReadonlyMap<string, ReadonlySet<string>>,
): void {
  const docsByPath = new Map(documents.map((doc) => [doc.filePath, doc]));

  for (const [principlePath, appliesTo] of principleAppliesTo) {
    const doc = docsByPath.get(principlePath);
    const bodyLinks = principleBodyLinks.get(principlePath);
    if (doc === undefined || bodyLinks === undefined) {
      continue;
    }

    const bodyTsRules = new Set(
      [...bodyLinks].filter((link) => link.startsWith(TYPESCRIPT_RULES_ROOT)),
    );

    for (const rulePath of appliesTo) {
      if (
        rulePath.startsWith(TYPESCRIPT_RULES_ROOT) &&
        !bodyTsRules.has(rulePath)
      ) {
        recordFinding(
          doc,
          "/body-links",
          `Frontmatter appliesTo "${rulePath}" is missing from Markdown body cross-references.`,
        );
      }
    }

    for (const rulePath of bodyTsRules) {
      if (!appliesTo.has(rulePath)) {
        recordFinding(
          doc,
          "/body-links",
          `Markdown body links "${rulePath}" which is missing from frontmatter appliesTo.`,
        );
      }
    }
  }

  for (const [rulePath, principles] of rulePrinciples) {
    const doc = docsByPath.get(rulePath);
    const bodyLinks = ruleBodyLinks.get(rulePath);
    if (doc === undefined || bodyLinks === undefined) {
      continue;
    }

    const bodyPrinciples = new Set(
      [...bodyLinks].filter(
        (link) =>
          link.startsWith(PRINCIPLES_ROOT) &&
          link !== `${PRINCIPLES_ROOT}README.md`,
      ),
    );

    for (const principlePath of principles) {
      if (!bodyPrinciples.has(principlePath)) {
        recordFinding(
          doc,
          "/body-links",
          `Frontmatter principle "${principlePath}" is missing from Markdown body Governing Principles.`,
        );
      }
    }

    for (const principlePath of bodyPrinciples) {
      if (!principles.has(principlePath)) {
        recordFinding(
          doc,
          "/body-links",
          `Markdown body links "${principlePath}" which is missing from frontmatter principles.`,
        );
      }
    }
  }
}

/**
 * Enforces bidirectional consistency between `agents/<name>/AGENT.md`
 * (`skills` and `consultedSkills`) and `skills/` (`SKILL.md` agent links):
 * - An agent must not list the same skill in both `skills` and `consultedSkills`.
 * - Every skill listed in `skills` or `consultedSkills` must exist and link back.
 * - Every agent linked by a skill must exist and list that skill in `skills` or `consultedSkills`.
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

  // Agent -> Skill checks (`skills` and `consultedSkills`).
  for (const agentPath of allAgentPaths) {
    const doc = docsByPath.get(agentPath);
    if (doc === undefined) {
      continue;
    }

    const owned = agentSkills.get(agentPath) ?? new Set<string>();
    const consulted = agentConsultedSkills.get(agentPath) ?? new Set<string>();

    for (const skillPath of owned) {
      if (consulted.has(skillPath)) {
        recordFinding(
          doc,
          "/consultedSkills",
          `Skill "${skillPath}" cannot be listed in both skills and consultedSkills.`,
        );
      }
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

    for (const skillPath of consulted) {
      const referencedAgents = skillAgents.get(skillPath);
      if (referencedAgents === undefined) {
        recordFinding(
          doc,
          "/consultedSkills",
          `Referenced consulted skill "${skillPath}" does not exist.`,
        );
      } else if (!referencedAgents.has(agentPath)) {
        recordFinding(
          doc,
          "/consultedSkills",
          `Referenced consulted skill "${skillPath}" does not link back to "${agentPath}".`,
        );
      }
    }
  }

  // Skill -> Agent checks.
  for (const [skillPath, agents] of skillAgents) {
    const doc = docsByPath.get(skillPath);
    if (doc === undefined) {
      continue;
    }

    for (const agentPath of agents) {
      if (!allAgentPaths.has(agentPath)) {
        recordFinding(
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
        recordFinding(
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
        recordFinding(
          doc,
          "/coverage",
          `Orphaned rule "${rulePath}" is not referenced in any agent's rules list.`,
        );
      }
    }
  }
}
