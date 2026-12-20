import { readFile } from "node:fs/promises";
import path from "node:path";

import {
  listAgentSpecFiles,
  listFlatMarkdownFiles,
} from "../loaders/document-discovery.ts";
import { FACTORY_LAYOUT } from "../config/layout.ts";
import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import { toPosix, toPosixRelative, walkFiles } from "../utils/fs.ts";
import {
  getBooleanField,
  getStringField,
  getStringListField,
} from "../utils/records.ts";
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
  `${FACTORY_LAYOUT.roots.agents}/db-agent/AGENT.md`,
  `${FACTORY_LAYOUT.roots.agents}/ui-ux-agent/AGENT.md`,
  `${FACTORY_LAYOUT.roots.agents}/devops-agent/AGENT.md`,
]);

interface LoadedRule {
  readonly relPath: string;
  readonly description: string;
  readonly domain: string | undefined;
  readonly layers: readonly string[];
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
  readonly layers?: readonly string[];
  readonly includeAlways?: boolean;
}

export interface ResolvedContext {
  readonly files: readonly string[];
  readonly layers: readonly string[];
  readonly rules: readonly string[];
  readonly ruleDescriptions: Readonly<Record<string, string>>;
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

function extractTypeScriptDomain(relPath: string): string | undefined {
  const prefix = `${FACTORY_LAYOUT.roots.rules}/typescript/`;
  if (!relPath.startsWith(prefix)) {
    return undefined;
  }
  const segment = relPath.slice(prefix.length).split("/")[0];
  return segment !== undefined && segment.length > 0
    ? segment.toLowerCase()
    : undefined;
}

async function loadRules(factoryRoot: string): Promise<LoadedRule[]> {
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

async function loadSpecialistAgents(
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

/**
 * Deterministically resolves the minimal set of `rules/`, governing
 * `principles/`, and lazy specialist `agents/` matching `options.files`
 * and/or `options.layers`.
 */
export async function resolveContextForFiles(
  options: ResolveContextOptions,
): Promise<ResolvedContext> {
  const normalizedFiles = options.files
    .map((file) => normalizeGlobTarget(file))
    .filter((file) => file.length > 0);
  const normalizedLayers = [
    ...new Set(
      (options.layers ?? [])
        .map((layer) => layer.trim().toLowerCase())
        .filter((layer) => layer.length > 0),
    ),
  ].sort();
  const includeAlways = options.includeAlways ?? true;
  const hasTsOrJsFiles = normalizedFiles.some((file) =>
    TS_OR_JS_EXTENSION.test(file),
  );
  const shouldIncludeAlways =
    includeAlways &&
    (normalizedFiles.length === 0 ||
      hasTsOrJsFiles ||
      normalizedLayers.length > 0);

  const [rules, specialists] = await Promise.all([
    loadRules(options.factoryRoot),
    loadSpecialistAgents(options.factoryRoot),
  ]);

  if (normalizedLayers.length > 0) {
    const validLayers = new Set<string>();
    for (const rule of rules) {
      if (rule.domain !== undefined) {
        validLayers.add(rule.domain);
      }
      for (const layer of rule.layers) {
        validLayers.add(layer);
      }
    }
    const unknownLayers = normalizedLayers.filter(
      (layer) => !validLayers.has(layer),
    );
    if (unknownLayers.length > 0) {
      throw new Error(
        `Unknown layer(s): ${unknownLayers.join(", ")}. Valid layers: ${[...validLayers].sort().join(", ")}.`,
      );
    }
  }

  const requestedLayerSet = new Set(normalizedLayers);
  const matchedRuleSet = new Set<string>();
  const layerMatchedRuleSet = new Set<string>();
  const matchedPrinciples = new Set<string>();
  const descriptionByRelPath = new Map<string, string>();

  for (const rule of rules) {
    const matchedByGlob =
      normalizedFiles.length > 0 &&
      rule.appliesTo.some((glob) =>
        normalizedFiles.some((file) => matchesGlob(file, glob)),
      );
    const matchedByLayer =
      requestedLayerSet.size > 0 &&
      ((rule.domain !== undefined && requestedLayerSet.has(rule.domain)) ||
        rule.layers.some((layer) => requestedLayerSet.has(layer)));
    const matchedByAlways = shouldIncludeAlways && rule.alwaysApply;

    if (matchedByGlob || matchedByLayer || matchedByAlways) {
      matchedRuleSet.add(rule.relPath);
      descriptionByRelPath.set(rule.relPath, rule.description);
      if ((matchedByGlob || matchedByLayer) && !rule.alwaysApply) {
        layerMatchedRuleSet.add(rule.relPath);
      }
      for (const principle of rule.principles) {
        matchedPrinciples.add(principle);
      }
    }
  }

  const triggeredSpecialists = new Set<string>();
  for (const agent of specialists) {
    if (
      agent.relPath === `${FACTORY_LAYOUT.roots.agents}/devops-agent/AGENT.md`
    ) {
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

  const sortedRelRules = [...matchedRuleSet].sort();
  const formattedRules: string[] = [];
  const ruleDescriptions: Record<string, string> = {};
  for (const relPath of sortedRelRules) {
    const formatted = fmt(relPath);
    formattedRules.push(formatted);
    const description = descriptionByRelPath.get(relPath);
    if (description !== undefined && description.length > 0) {
      ruleDescriptions[formatted] = description;
    }
  }

  return {
    files: normalizedFiles,
    layers: normalizedLayers,
    rules: formattedRules,
    ruleDescriptions,
    principles: [...matchedPrinciples].sort().map(fmt),
    specialists: [...triggeredSpecialists].sort().map(fmt),
  };
}

/**
 * Formats a `ResolvedContext` into an ultra-compact plain-text block designed
 * for minimal token overhead in skill invocations, including 1-line rule
 * descriptions so agents immediately see applicable TypeScript practices.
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
      const description = resolved.ruleDescriptions[rule];
      lines.push(
        description !== undefined && description.length > 0
          ? `- ${rule} — ${description}`
          : `- ${rule}`,
      );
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
