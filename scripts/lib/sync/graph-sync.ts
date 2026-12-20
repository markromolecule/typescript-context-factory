import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import { listFlatMarkdownFiles } from "../loaders/document-discovery.ts";
import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import { toPosixRelative, walkFiles } from "../utils/fs.ts";
import { getStringListField } from "../utils/records.ts";

const TS_RULES_PREFIX = `${FACTORY_LAYOUT.roots.rules}/typescript/`;
const CROSS_REF_HEADING = "## Cross-References";

interface RuleRef {
  readonly relPath: string;
  readonly title: string;
}

export interface GraphSyncResult {
  readonly updatedPaths: readonly string[];
  readonly principlesScanned: number;
}

function extractFirstHeading(body: string, fallbackPath: string): string {
  const match = /^#\s+(.+)$/m.exec(body);
  if (match?.[1] !== undefined) {
    return match[1].trim();
  }
  const stem = path.posix.basename(fallbackPath, ".md");
  return stem
    .split("-")
    .map((word) => (word[0]?.toUpperCase() ?? "") + word.slice(1))
    .join(" ");
}

function splitRawFrontmatter(markdown: string): {
  readonly rawYaml: string;
  readonly body: string;
} {
  const normalized = markdown.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    throw new Error("Expected leading YAML frontmatter block.");
  }
  const closingIndex = normalized.indexOf("\n---\n", 4);
  if (closingIndex === -1) {
    throw new Error("Unterminated YAML frontmatter block.");
  }
  return {
    rawYaml: normalized.slice(4, closingIndex),
    body: normalized.slice(closingIndex + 5),
  };
}

function replaceYamlAppliesTo(
  rawYaml: string,
  nextApplies: readonly string[],
): string {
  const formattedBlock =
    nextApplies.length > 0
      ? `appliesTo:\n${nextApplies.map((entry) => `  - ${entry}`).join("\n")}`
      : "appliesTo: []";

  const lines = rawYaml.split("\n");
  const startIdx = lines.findIndex((line) => /^appliesTo:/.test(line));
  if (startIdx === -1) {
    return `${rawYaml.trimEnd()}\n${formattedBlock}`;
  }

  let endIdx = startIdx + 1;
  while (endIdx < lines.length) {
    const line = lines[endIdx];
    if (line === undefined || /^[A-Za-z0-9_-]+:/.test(line)) {
      break;
    }
    endIdx += 1;
  }

  const nextLines = [
    ...lines.slice(0, startIdx),
    ...formattedBlock.split("\n"),
    ...lines.slice(endIdx),
  ];
  return nextLines.join("\n");
}

function replaceCrossReferencesSection(
  body: string,
  refs: readonly RuleRef[],
): string {
  const lines = refs.map((ref) => `- [${ref.title}](../${ref.relPath})`);
  const block =
    lines.length > 0
      ? `${CROSS_REF_HEADING}\n\n${lines.join("\n")}\n`
      : `${CROSS_REF_HEADING}\n\n_None._\n`;

  const headingIndex = body.indexOf(CROSS_REF_HEADING);
  if (headingIndex === -1) {
    return `${body.trimEnd()}\n\n${block}`;
  }

  const afterHeading = body.slice(headingIndex + CROSS_REF_HEADING.length);
  const nextHeadingMatch = /\n##\s+/.exec(afterHeading);
  if (nextHeadingMatch === null) {
    return `${body.slice(0, headingIndex)}${block}`;
  }

  const tail = afterHeading.slice(nextHeadingMatch.index + 1);
  return `${body.slice(0, headingIndex)}${block}\n${tail}`;
}

/**
 * Derives `principles/*.md` frontmatter `appliesTo` TypeScript rule lists and
 * `## Cross-References` Markdown links deterministically from
 * `rules/typescript/` frontmatter `principles` arrays (ADR-0012).
 */
export async function syncPrincipleRuleGraph(
  rootDir: string,
  dryRun = false,
): Promise<GraphSyncResult> {
  const tsRuleFiles = await walkFiles(
    path.resolve(rootDir, FACTORY_LAYOUT.roots.rules, "typescript"),
    (name) => name.endsWith(".md") && name !== "README.md",
  );

  const refsByPrinciple = new Map<string, RuleRef[]>();
  for (const fullPath of tsRuleFiles) {
    const raw = await readFile(fullPath, "utf8");
    const parsed = parseMarkdownFrontmatter(raw);
    if (!parsed.hasFrontmatter) {
      continue;
    }
    const relPath = toPosixRelative(rootDir, fullPath);
    const title = extractFirstHeading(parsed.body, relPath);
    for (const principlePath of getStringListField(parsed.data, "principles")) {
      const list = refsByPrinciple.get(principlePath) ?? [];
      list.push({ relPath, title });
      refsByPrinciple.set(principlePath, list);
    }
  }

  const principleFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, FACTORY_LAYOUT.roots.principles),
  );
  const updatedPaths: string[] = [];

  for (const fullPath of principleFiles) {
    const principleRel = toPosixRelative(rootDir, fullPath);
    const original = await readFile(fullPath, "utf8");
    const { rawYaml, body } = splitRawFrontmatter(original);
    const parsedPrinciple = parseMarkdownFrontmatter(original);
    const existingApplies = getStringListField(
      parsedPrinciple.data,
      "appliesTo",
    );
    const nonTsApplies = existingApplies.filter(
      (entry) => !entry.startsWith(TS_RULES_PREFIX),
    );
    const derivedRefs = [...(refsByPrinciple.get(principleRel) ?? [])].sort(
      (a, b) => a.relPath.localeCompare(b.relPath),
    );
    const nextApplies = [
      ...nonTsApplies,
      ...derivedRefs.map((ref) => ref.relPath),
    ];

    const nextYaml = replaceYamlAppliesTo(rawYaml, nextApplies);
    const nextBody = replaceCrossReferencesSection(body, derivedRefs);
    const updated = `---\n${nextYaml}\n---\n${nextBody}`;

    if (updated !== original.replace(/\r\n/g, "\n")) {
      updatedPaths.push(principleRel);
      if (!dryRun) {
        await writeFile(fullPath, updated, "utf8");
      }
    }
  }

  return {
    updatedPaths,
    principlesScanned: principleFiles.length,
  };
}
