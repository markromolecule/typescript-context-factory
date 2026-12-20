import { readFile } from "node:fs/promises";
import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import {
  listAgentSpecFiles,
  listFlatMarkdownFiles,
} from "../loaders/document-discovery.ts";
import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import { toPosixRelative, walkFiles } from "../utils/fs.ts";
import {
  getBooleanField,
  getStringField,
  getStringListField,
} from "../utils/records.ts";

const LAZY_SPECIALIST_AGENTS = new Set([
  `${FACTORY_LAYOUT.roots.agents}/db-agent/AGENT.md`,
  `${FACTORY_LAYOUT.roots.agents}/ui-ux-agent/AGENT.md`,
  `${FACTORY_LAYOUT.roots.agents}/devops-agent/AGENT.md`,
]);

export interface LoadedRule {
  readonly relPath: string;
  readonly description: string;
  readonly domain: string | undefined;
  readonly layers: readonly string[];
  readonly appliesTo: readonly string[];
  readonly principles: readonly string[];
  readonly alwaysApply: boolean;
}

export interface LoadedAgent {
  readonly relPath: string;
  readonly rules: ReadonlySet<string>;
}

export function extractTypeScriptDomain(relPath: string): string | undefined {
  const prefix = `${FACTORY_LAYOUT.roots.rules}/typescript/`;
  if (!relPath.startsWith(prefix)) {
    return undefined;
  }
  const segment = relPath.slice(prefix.length).split("/")[0];
  return segment !== undefined && segment.length > 0
    ? segment.toLowerCase()
    : undefined;
}

export async function loadRules(factoryRoot: string): Promise<LoadedRule[]> {
  const globalFiles = await listFlatMarkdownFiles(
    path.resolve(factoryRoot, FACTORY_LAYOUT.roots.rules, "global"),
  );
  const tsFiles = await walkFiles(
    path.resolve(factoryRoot, FACTORY_LAYOUT.roots.rules, "typescript"),
    (name) => name.endsWith(".md") && name !== "README.md",
  );

  const rules: LoadedRule[] = [];
  for (const fullPath of [...globalFiles, ...tsFiles]) {
    const raw = await readFile(fullPath, "utf8");
    const parsed = parseMarkdownFrontmatter(raw);
    if (!parsed.hasFrontmatter) {
      continue;
    }
    const relPath = toPosixRelative(factoryRoot, fullPath);
    rules.push({
      relPath,
      description: getStringField(parsed.data, "description") ?? "",
      domain: extractTypeScriptDomain(relPath),
      layers: getStringListField(parsed.data, "layers").map((layer) =>
        layer.toLowerCase(),
      ),
      appliesTo: getStringListField(parsed.data, "appliesTo"),
      principles: getStringListField(parsed.data, "principles"),
      alwaysApply: getBooleanField(parsed.data, "alwaysApply") ?? false,
    });
  }

  return rules;
}

export async function loadSpecialistAgents(
  factoryRoot: string,
): Promise<LoadedAgent[]> {
  const specFiles = await listAgentSpecFiles(
    path.resolve(factoryRoot, FACTORY_LAYOUT.roots.agents),
  );
  const specialists: LoadedAgent[] = [];

  for (const fullPath of specFiles) {
    const relPath = toPosixRelative(factoryRoot, fullPath);
    if (!LAZY_SPECIALIST_AGENTS.has(relPath)) {
      continue;
    }
    const raw = await readFile(fullPath, "utf8");
    const parsed = parseMarkdownFrontmatter(raw);
    if (!parsed.hasFrontmatter) {
      continue;
    }
    specialists.push({
      relPath,
      rules: new Set(getStringListField(parsed.data, "rules")),
    });
  }

  return specialists;
}
