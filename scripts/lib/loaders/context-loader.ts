import { readFile } from "node:fs/promises";
import path from "node:path";

import type { ValidateFunction } from "ajv";

import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import type {
  DocumentKind,
  DocumentValidationResult,
  SchemaFinding,
  ValidationSummary,
} from "../types/validation.ts";
import { pathExists, toPosixRelative } from "../utils/fs.ts";
import { extractRelativeMarkdownLinks } from "../utils/markdown-links.ts";
import { getStringListField } from "../utils/records.ts";
import { validateAgentIntegrity } from "../validators/agent-integrity.ts";
import {
  validateAgentRuleCoverage,
  validateAgentSkillCrossReferences,
  validatePrincipleRuleBodyParity,
  validatePrincipleRuleCrossReferences,
} from "../validators/cross-references.ts";
import {
  validateIndexGraph,
  validateIndexReadmeLinks,
} from "../validators/index-integrity.ts";
import {
  loadSchemaRegistry,
  SCHEMA_FILES,
  validateAgainstSchema,
} from "../validators/schema-validator.ts";
import { validateSkillIntegrity } from "../validators/skill-integrity.ts";
import { discoverRepositoryDocuments } from "./document-discovery.ts";

/**
 * Tracks bidirectional references collected while validating individual files
 * so graph-level integrity checks can run once all documents are parsed.
 */
interface ReferenceGraph {
  readonly principleAppliesTo: Map<string, Set<string>>;
  readonly principleBodyLinks: Map<string, Set<string>>;
  readonly rulePrinciples: Map<string, Set<string>>;
  readonly ruleBodyLinks: Map<string, Set<string>>;
  readonly allRulePaths: Set<string>;
  readonly agentSkills: Map<string, Set<string>>;
  readonly agentConsultedSkills: Map<string, Set<string>>;
  readonly agentRules: Map<string, Set<string>>;
  readonly skillAgents: Map<string, Set<string>>;
  readonly indexLinks: Map<string, Set<string>>;
}

/**
 * Verifies relative Markdown links inside a Markdown document and returns all
 * resolved repo-relative POSIX paths for downstream parity checks.
 */
async function validateAndCollectBodyLinks(
  rootDir: string,
  fileRelPath: string,
  rawMarkdown: string,
  findings: SchemaFinding[],
): Promise<Set<string>> {
  const fileDir = path.dirname(path.resolve(rootDir, fileRelPath));
  const resolvedTargets = new Set<string>();

  for (const link of extractRelativeMarkdownLinks(rawMarkdown)) {
    const resolved = path.resolve(fileDir, link);
    const repoRel = toPosixRelative(rootDir, resolved).replace(/\/+$/, "");
    if (!(await pathExists(resolved))) {
      findings.push({
        instancePath: "/links",
        message: `Broken link "${link}" (resolved to "${repoRel}").`,
      });
      continue;
    }
    resolvedTargets.add(repoRel);
  }

  return resolvedTargets;
}

/**
 * Validates a JSON eval fixture against `schemas/eval.schema.json` and ensures
 * every skill, agent, and rule path it targets exists on disk.
 */
async function validateEvalDocument(
  rootDir: string,
  filePath: string,
  schemaPath: string,
  raw: string,
  validator: ValidateFunction,
): Promise<DocumentValidationResult> {
  const parsedJson: unknown = JSON.parse(raw);
  const findings = validateAgainstSchema(validator, parsedJson);

  for (const refKey of [
    "targetSkills",
    "targetAgents",
    "targetRules",
  ] as const) {
    for (const targetPath of getStringListField(parsedJson, refKey)) {
      if (!(await pathExists(path.resolve(rootDir, targetPath)))) {
        findings.push({
          instancePath: `/${refKey}`,
          message: `Referenced path "${targetPath}" does not exist.`,
        });
      }
    }
  }

  return {
    filePath,
    kind: "eval",
    schemaPath,
    valid: findings.length === 0,
    findings,
  };
}

/**
 * Validates a Markdown context document's YAML frontmatter against its schema,
 * runs extra skill/agent/body-link integrity checks, and records graph edges for
 * cross-reference verification.
 */
async function validateMarkdownDocument(
  rootDir: string,
  filePath: string,
  kind: Exclude<DocumentKind, "eval">,
  schemaPath: string,
  raw: string,
  validator: ValidateFunction,
  graph: ReferenceGraph,
): Promise<DocumentValidationResult> {
  const parsed = parseMarkdownFrontmatter(raw);
  if (!parsed.hasFrontmatter) {
    return {
      filePath,
      kind,
      schemaPath,
      valid: false,
      findings: [
        {
          instancePath: "/",
          message: "Missing YAML frontmatter block.",
        },
      ],
    };
  }

  const findings = validateAgainstSchema(validator, parsed.data);

  if (kind === "principle") {
    graph.principleAppliesTo.set(
      filePath,
      new Set(getStringListField(parsed.data, "appliesTo")),
    );
    const bodyLinks = await validateAndCollectBodyLinks(
      rootDir,
      filePath,
      parsed.body,
      findings,
    );
    graph.principleBodyLinks.set(filePath, bodyLinks);
  } else if (kind === "global-rule") {
    graph.allRulePaths.add(filePath);
    await validateAndCollectBodyLinks(rootDir, filePath, parsed.body, findings);
  } else if (kind === "typescript-rule") {
    graph.allRulePaths.add(filePath);
    graph.rulePrinciples.set(
      filePath,
      new Set(getStringListField(parsed.data, "principles")),
    );
    const bodyLinks = await validateAndCollectBodyLinks(
      rootDir,
      filePath,
      parsed.body,
      findings,
    );
    graph.ruleBodyLinks.set(filePath, bodyLinks);
  } else if (kind === "agent") {
    const integrity = await validateAgentIntegrity(
      rootDir,
      filePath,
      raw,
      parsed.data,
    );
    findings.push(...integrity.findings);
    graph.agentSkills.set(
      filePath,
      new Set(getStringListField(parsed.data, "skills")),
    );
    graph.agentConsultedSkills.set(
      filePath,
      new Set(getStringListField(parsed.data, "consultedSkills")),
    );
    graph.agentRules.set(
      filePath,
      new Set(getStringListField(parsed.data, "rules")),
    );
  } else if (kind === "skill") {
    const integrity = await validateSkillIntegrity(
      rootDir,
      filePath,
      raw,
      parsed.data,
    );
    findings.push(...integrity.findings);
    graph.skillAgents.set(filePath, new Set(integrity.linkedAgents));
  } else if (kind === "index") {
    const integrity = await validateIndexReadmeLinks(rootDir, filePath, raw);
    findings.push(...integrity.findings);
    graph.indexLinks.set(filePath, new Set(integrity.linkedTargets));
  }

  return {
    filePath,
    kind,
    schemaPath,
    valid: findings.length === 0,
    findings,
  };
}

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
  const graph: ReferenceGraph = {
    principleAppliesTo: new Map(),
    principleBodyLinks: new Map(),
    rulePrinciples: new Map(),
    ruleBodyLinks: new Map(),
    allRulePaths: new Set(),
    agentSkills: new Map(),
    agentConsultedSkills: new Map(),
    agentRules: new Map(),
    skillAgents: new Map(),
    indexLinks: new Map(),
  };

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
