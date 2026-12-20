import { readFile } from "node:fs/promises";

import type {
  DocumentValidationResult,
  ValidationSummary,
} from "../types/validation.ts";
import { toPosixRelative } from "../utils/fs.ts";
import {
  validateAgentRuleCoverage,
  validateAgentSkillCrossReferences,
  validatePrincipleRuleBodyParity,
  validatePrincipleRuleCrossReferences,
} from "../validators/cross-references.ts";
import {
  createReferenceGraph,
  validateEvalDocument,
  validateMarkdownDocument,
} from "../validators/document-validators.ts";
import { validateIndexGraph } from "../validators/index-integrity.ts";
import {
  loadSchemaRegistry,
  SCHEMA_FILES,
} from "../validators/schema-validator.ts";
import { discoverRepositoryDocuments } from "./document-discovery.ts";

/**
 * Validates all schemas, Markdown frontmatter contracts, JSON eval suites,
 * skill/agent/rule/principle integrity rules, and bidirectional cross-references.
 */
export async function validateContextRepository(
  rootDir: string,
): Promise<ValidationSummary> {
  const registry = await loadSchemaRegistry(rootDir);
  const groups = await discoverRepositoryDocuments(rootDir);
  const documents: DocumentValidationResult[] = [];
  const graph = createReferenceGraph();

  for (const { kind, files } of groups) {
    const validator = registry.validators[kind];
    const schemaPath = SCHEMA_FILES[kind];

    for (const fullPath of files) {
      const filePath = toPosixRelative(rootDir, fullPath);
      if (validator === undefined) {
        documents.push({
          filePath,
          kind,
          schemaPath,
          valid: false,
          parseError: `Schema "${schemaPath}" failed to compile.`,
          findings: [],
        });
        continue;
      }

      try {
        const raw = await readFile(fullPath, "utf8");
        const result =
          kind === "eval"
            ? await validateEvalDocument(
                rootDir,
                filePath,
                schemaPath,
                raw,
                validator,
              )
            : await validateMarkdownDocument(
                rootDir,
                filePath,
                kind,
                schemaPath,
                raw,
                validator,
                graph,
              );
        documents.push(result);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        documents.push({
          filePath,
          kind,
          schemaPath,
          valid: false,
          parseError: message,
          findings: [],
        });
      }
    }
  }

  validatePrincipleRuleCrossReferences(
    documents,
    graph.principleAppliesTo,
    graph.rulePrinciples,
  );
  validatePrincipleRuleBodyParity(
    documents,
    graph.principleAppliesTo,
    graph.principleBodyLinks,
    graph.rulePrinciples,
    graph.ruleBodyLinks,
  );
  validateAgentSkillCrossReferences(
    documents,
    graph.agentSkills,
    graph.agentConsultedSkills,
    graph.skillAgents,
  );
  validateAgentRuleCoverage(documents, graph.allRulePaths, graph.agentRules);
  await validateIndexGraph(rootDir, documents, graph.indexLinks);

  return {
    schemasLoaded: registry.schemasLoaded,
    schemaErrors: registry.schemaErrors,
    documents,
  };
}
