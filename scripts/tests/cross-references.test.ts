import assert from "node:assert/strict";
import test from "node:test";

import type { DocumentValidationResult } from "../lib/types/validation.ts";
import {
  validateAgentRuleCoverage,
  validateAgentSkillCrossReferences,
  validatePrincipleRuleBodyParity,
} from "../lib/validators/cross-references.ts";

function makeDoc(
  filePath: string,
  kind: DocumentValidationResult["kind"],
): DocumentValidationResult {
  return {
    filePath,
    kind,
    schemaPath: "schemas/test.schema.json",
    valid: true,
    findings: [],
  };
}

test("validateAgentSkillCrossReferences validates skills + consultedSkills and rejects overlap", () => {
  const agentDoc = makeDoc(".agents/ui-ux-agent/AGENT.md", "agent");
  const skillDoc = makeDoc(".skills/productivity/context/SKILL.md", "skill");
  const docs = [agentDoc, skillDoc];

  validateAgentSkillCrossReferences(
    docs,
    new Map([[agentDoc.filePath, new Set([skillDoc.filePath])]]),
    new Map([[agentDoc.filePath, new Set([skillDoc.filePath])]]),
    new Map([[skillDoc.filePath, new Set([agentDoc.filePath])]]),
  );

  assert.equal(agentDoc.valid, false);
  assert.match(
    agentDoc.findings[0]?.message ?? "",
    /cannot be listed in both skills and consultedSkills/,
  );
});

test("validateAgentSkillCrossReferences accepts consultedSkills without requiring skills entry", () => {
  const agentDoc = makeDoc(".agents/db-agent/AGENT.md", "agent");
  const skillDoc = makeDoc(".skills/productivity/context/SKILL.md", "skill");
  const docs = [agentDoc, skillDoc];

  validateAgentSkillCrossReferences(
    docs,
    new Map([[agentDoc.filePath, new Set()]]),
    new Map([[agentDoc.filePath, new Set([skillDoc.filePath])]]),
    new Map([[skillDoc.filePath, new Set([agentDoc.filePath])]]),
  );

  assert.equal(agentDoc.valid, true);
  assert.equal(skillDoc.valid, true);
});

test("validateAgentRuleCoverage flags orphaned rules", () => {
  const coveredRule = makeDoc(
    ".rules/typescript/api/service-layer.md",
    "typescript-rule",
  );
  const orphanRule = makeDoc(
    ".rules/typescript/hooks/query-hooks.md",
    "typescript-rule",
  );
  const docs = [coveredRule, orphanRule];

  validateAgentRuleCoverage(
    docs,
    new Set([coveredRule.filePath, orphanRule.filePath]),
    new Map([
      [".agents/architect-agent/AGENT.md", new Set([coveredRule.filePath])],
    ]),
  );

  assert.equal(coveredRule.valid, true);
  assert.equal(orphanRule.valid, false);
  assert.match(orphanRule.findings[0]?.message ?? "", /Orphaned rule/);
});

test("validatePrincipleRuleBodyParity flags missing cross-reference links in principle bodies", () => {
  const principleDoc = makeDoc(".principles/kiss.md", "principle");
  const rulePath = ".rules/typescript/database/prisma-orm.md";
  const docs = [principleDoc];

  validatePrincipleRuleBodyParity(
    docs,
    new Map([[principleDoc.filePath, new Set([rulePath])]]),
    new Map([[principleDoc.filePath, new Set()]]),
    new Map(),
    new Map(),
  );

  assert.equal(principleDoc.valid, false);
  assert.match(
    principleDoc.findings[0]?.message ?? "",
    /missing from Markdown body cross-references/,
  );
});
