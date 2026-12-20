import { FACTORY_LAYOUT } from "../config/layout.ts";
import type { DocumentValidationResult } from "../types/validation.ts";
import { recordValidationFinding } from "./readme-link-integrity.ts";

const PRINCIPLES_ROOT = `${FACTORY_LAYOUT.roots.principles}/`;
const TYPESCRIPT_RULES_ROOT = `${FACTORY_LAYOUT.roots.rules}/typescript/`;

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

  for (const [rulePath, principles] of rulePrinciples) {
    const doc = docsByPath.get(rulePath);
    if (doc === undefined) {
      continue;
    }

    for (const principlePath of principles) {
      const principleTargets = principleAppliesTo.get(principlePath);
      if (principleTargets === undefined) {
        recordValidationFinding(
          doc,
          "/principles",
          `Referenced principle "${principlePath}" does not exist.`,
        );
      } else if (!principleTargets.has(rulePath)) {
        recordValidationFinding(
          doc,
          "/principles",
          `Referenced principle "${principlePath}" does not list "${rulePath}" in appliesTo.`,
        );
      }
    }
  }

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
        recordValidationFinding(
          doc,
          "/appliesTo",
          `Referenced rule "${rulePath}" does not exist.`,
        );
      } else if (!referencedPrinciples.has(principlePath)) {
        recordValidationFinding(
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
        recordValidationFinding(
          doc,
          "/body-links",
          `Frontmatter appliesTo "${rulePath}" is missing from Markdown body cross-references.`,
        );
      }
    }

    for (const rulePath of bodyTsRules) {
      if (!appliesTo.has(rulePath)) {
        recordValidationFinding(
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
        recordValidationFinding(
          doc,
          "/body-links",
          `Frontmatter principle "${principlePath}" is missing from Markdown body Governing Principles.`,
        );
      }
    }

    for (const principlePath of bodyPrinciples) {
      if (!principles.has(principlePath)) {
        recordValidationFinding(
          doc,
          "/body-links",
          `Markdown body links "${principlePath}" which is missing from frontmatter principles.`,
        );
      }
    }
  }
}
