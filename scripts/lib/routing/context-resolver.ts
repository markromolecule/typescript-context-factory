import { readFile } from "node:fs/promises";
import path from "node:path";

import {
  listAgentSpecFiles,
  listFlatMarkdownFiles,
} from "../loaders/document-discovery.ts";
import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import { toPosix, toPosixRelative, walkFiles } from "../utils/fs.ts";
import { getBooleanField, getStringListField } from "../utils/records.ts";
import { matchesGlob, normalizeGlobTarget } from "./glob.ts";

const TS_OR_JS_EXTENSION = /\.(?:[cm]?tsx?|[cm]?jsx?)$/;

const DEVOPS_TRIGGER_PATTERNS = [
  ".github/workflows/**",
  ".github/actions/**",
  ".github/dependabot.*",
  "**/Dockerfile*",
  "**/docker-compose*",
  "vercel.json",
  "railway.*",
  ".env*",
  "infra/**",
  "terraform/**",
  "k8s/**",
  "helm/**",
] as const;

const LAZY_SPECIALIST_AGENTS = new Set([
  ".agents/db-agent/AGENT.md",
  ".agents/ui-ux-agent/AGENT.md",
  ".agents/devops-agent/AGENT.md",
]);

interface LoadedRule {
  readonly relPath: string;
  readonly appliesTo: readonly string[];
  readonly principles: readonly string[];
  readonly alwaysApply: boolean;
}

interface LoadedAgent {
  readonly relPath: string;
  readonly rules: ReadonlySet<string>;
}

export interface ResolveContextOptions {
  readonly factoryRoot: string;
  readonly cwd?: string;
  readonly files: readonly string[];
  readonly includeAlways?: boolean;
}

export interface ResolvedContext {
  readonly files: readonly string[];
  readonly rules: readonly string[];
  readonly principles: readonly string[];
  readonly specialists: readonly string[];
}

function formatFactoryAssetPath(
  factoryRoot: string,
  cwd: string | undefined,
  relPath: string,
): string {
  if (cwd === undefined) {
    return relPath;
  }
  const relFactory = toPosix(path.relative(cwd, factoryRoot));
  if (
    relFactory === "" ||
    relFactory.startsWith("..") ||
    path.isAbsolute(relFactory)
  ) {
    return relPath;
  }
  return `${relFactory}/${relPath}`;
}

async function loadRules(factoryRoot: string): Promise<LoadedRule[]> {
  const globalFiles = await listFlatMarkdownFiles(
    path.resolve(factoryRoot, ".rules/global"),
  );
  const tsFiles = await walkFiles(
    path.resolve(factoryRoot, ".rules/typescript"),
    (name) => name.endsWith(".md") && name !== "README.md",
  );

  const rules: LoadedRule[] = [];
  for (const fullPath of [...globalFiles, ...tsFiles]) {
    const raw = await readFile(fullPath, "utf8");
    const parsed = parseMarkdownFrontmatter(raw);
    if (!parsed.hasFrontmatter) {
      continue;
    }
    rules.push({
      relPath: toPosixRelative(factoryRoot, fullPath),
      appliesTo: getStringListField(parsed.data, "appliesTo"),
      principles: getStringListField(parsed.data, "principles"),
      alwaysApply: getBooleanField(parsed.data, "alwaysApply") ?? false,
    });
  }

  return rules;
}

async function loadSpecialistAgents(
  factoryRoot: string,
): Promise<LoadedAgent[]> {
  const specFiles = await listAgentSpecFiles(
    path.resolve(factoryRoot, ".agents"),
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

/**
 * Deterministically resolves the minimal set of `.rules/`, governing
 * `.principles/`, and lazy specialist `.agents/` matching `options.files`.
 */
export async function resolveContextForFiles(
  options: ResolveContextOptions,
): Promise<ResolvedContext> {
  const normalizedFiles = options.files
    .map((file) => normalizeGlobTarget(file))
    .filter((file) => file.length > 0);
  const includeAlways = options.includeAlways ?? true;
  const hasTsOrJsFiles = normalizedFiles.some((file) =>
    TS_OR_JS_EXTENSION.test(file),
  );
  const shouldIncludeAlways =
    includeAlways && (normalizedFiles.length === 0 || hasTsOrJsFiles);

  const [rules, specialists] = await Promise.all([
    loadRules(options.factoryRoot),
    loadSpecialistAgents(options.factoryRoot),
  ]);

  const matchedRuleSet = new Set<string>();
  const layerMatchedRuleSet = new Set<string>();
  const matchedPrinciples = new Set<string>();

  for (const rule of rules) {
    const matchedByGlob =
      normalizedFiles.length > 0 &&
      rule.appliesTo.some((glob) =>
        normalizedFiles.some((file) => matchesGlob(file, glob)),
      );
    const matchedByAlways = shouldIncludeAlways && rule.alwaysApply;

    if (matchedByGlob || matchedByAlways) {
      matchedRuleSet.add(rule.relPath);
      if (matchedByGlob && !rule.alwaysApply) {
        layerMatchedRuleSet.add(rule.relPath);
      }
      for (const principle of rule.principles) {
        matchedPrinciples.add(principle);
      }
    }
  }

  const triggeredSpecialists = new Set<string>();
  for (const agent of specialists) {
    if (agent.relPath === ".agents/devops-agent/AGENT.md") {
      const touchesDevops = normalizedFiles.some((file) =>
        DEVOPS_TRIGGER_PATTERNS.some((pattern) => matchesGlob(file, pattern)),
      );
      if (touchesDevops) {
        triggeredSpecialists.add(agent.relPath);
      }
      continue;
    }

    for (const rulePath of layerMatchedRuleSet) {
      if (agent.rules.has(rulePath)) {
        triggeredSpecialists.add(agent.relPath);
        break;
      }
    }
  }

  const fmt = (relPath: string): string =>
    formatFactoryAssetPath(options.factoryRoot, options.cwd, relPath);

  return {
    files: normalizedFiles,
    rules: [...matchedRuleSet].sort().map(fmt),
    principles: [...matchedPrinciples].sort().map(fmt),
    specialists: [...triggeredSpecialists].sort().map(fmt),
  };
}

/**
 * Formats a `ResolvedContext` into an ultra-compact plain-text block designed
 * for minimal token overhead in skill invocations.
 */
export function formatResolvedContextCompact(
  resolved: ResolvedContext,
): string {
  const lines: string[] = [];

  lines.push("RULES:");
  if (resolved.rules.length === 0) {
    lines.push("- (none)");
  } else {
    for (const rule of resolved.rules) {
      lines.push(`- ${rule}`);
    }
  }

  lines.push("PRINCIPLES:");
  if (resolved.principles.length === 0) {
    lines.push("- (none)");
  } else {
    for (const principle of resolved.principles) {
      lines.push(`- ${principle}`);
    }
  }

  lines.push("SPECIALISTS:");
  if (resolved.specialists.length === 0) {
    lines.push("- (none)");
  } else {
    for (const specialist of resolved.specialists) {
      lines.push(`- ${specialist}`);
    }
  }

  return lines.join("\n");
}
