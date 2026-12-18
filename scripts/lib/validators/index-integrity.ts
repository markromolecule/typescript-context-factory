import { readFile } from "node:fs/promises";
import path from "node:path";

import {
  listAgentSpecFiles,
  listEvalJsonFiles,
  listFlatMarkdownFiles,
  listImmediateSubdirectories,
  listSkillFiles,
  REQUIRED_INDEX_READMES,
} from "../loaders/document-discovery.ts";
import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import type {
  DocumentValidationResult,
  SchemaFinding,
} from "../types/validation.ts";
import { pathExists, toPosixRelative, walkFiles } from "../utils/fs.ts";
import { extractRelativeMarkdownLinks } from "../utils/markdown-links.ts";
import { getStringField } from "../utils/records.ts";

export const ROOT_AGENT_INSTRUCTION_FILES = ["AGENTS.md", "CLAUDE.md"] as const;

export interface IndexReadmeLinkResult {
  readonly findings: readonly SchemaFinding[];
  readonly linkedTargets: readonly string[];
}

/**
 * Strips trailing slashes from a repo-relative POSIX path so directory links
 * like `.principles/` and `.principles` normalize identically.
 */
function normalizeRepoRel(repoRel: string): string {
  return repoRel.replace(/\/+$/, "");
}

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
 * Returns true when `linkedTargets` indexes `expectedPath`, accepting either a
 * direct file/directory link or a sibling directory <-> `README.md` equivalence.
 */
function isPathIndexed(
  linkedTargets: ReadonlySet<string>,
  expectedPath: string,
): boolean {
  const normalized = normalizeRepoRel(expectedPath);
  if (linkedTargets.has(normalized)) {
    return true;
  }
  if (normalized.endsWith("/README.md")) {
    const parentDir = normalized.slice(0, -"/README.md".length);
    return linkedTargets.has(parentDir);
  }
  return linkedTargets.has(`${normalized}/README.md`);
}

/**
 * Verifies every relative Markdown link inside a single Markdown file resolves
 * to an existing filesystem path and returns all resolved repo-relative targets.
 */
async function collectValidatedRelativeLinks(
  rootDir: string,
  fileRelPath: string,
  rawMarkdown: string,
  instancePath: string,
  findings: SchemaFinding[],
): Promise<Set<string>> {
  const fileDir = path.dirname(path.resolve(rootDir, fileRelPath));
  const linkedTargets = new Set<string>();

  for (const link of extractRelativeMarkdownLinks(rawMarkdown)) {
    const resolved = path.resolve(fileDir, link);
    const repoRel = normalizeRepoRel(toPosixRelative(rootDir, resolved));
    if (!(await pathExists(resolved))) {
      findings.push({
        instancePath,
        message: `Broken link "${link}" in "${fileRelPath}" (resolved to "${repoRel}").`,
      });
      continue;
    }
    linkedTargets.add(repoRel);
  }

  return linkedTargets;
}

/**
 * Validates all relative Markdown links inside an index `README.md` file and
 * collects its resolved repo-relative link targets for completeness checks.
 */
export async function validateIndexReadmeLinks(
  rootDir: string,
  readmeRelPath: string,
  rawMarkdown: string,
): Promise<IndexReadmeLinkResult> {
  const findings: SchemaFinding[] = [];
  const linkedTargets = await collectValidatedRelativeLinks(
    rootDir,
    readmeRelPath,
    rawMarkdown,
    "/links",
    findings,
  );

  return {
    findings,
    linkedTargets: [...linkedTargets].sort(),
  };
}

/**
 * Checks that every expected target path is linked from `readmePath`.
 */
function checkReadmeCoversTargets(
  docsByPath: ReadonlyMap<string, DocumentValidationResult>,
  indexLinksByPath: ReadonlyMap<string, ReadonlySet<string>>,
  readmePath: string,
  expectedTargets: readonly string[],
): void {
  const doc = docsByPath.get(readmePath);
  const linkedTargets = indexLinksByPath.get(readmePath);
  if (doc === undefined || linkedTargets === undefined) {
    return;
  }

  for (const targetPath of expectedTargets) {
    if (!isPathIndexed(linkedTargets, targetPath)) {
      recordFinding(
        doc,
        "/completeness",
        `Index "${readmePath}" does not link to "${targetPath}".`,
      );
    }
  }
}

/**
 * Verifies every required top-level and category-hub `README.md` exists on disk.
 * If root `README.md` itself is missing, synthesizes a failing validation result
 * so missing indexes are never silently skipped.
 */
async function checkRequiredIndexReadmes(
  rootDir: string,
  documents: DocumentValidationResult[],
  docsByPath: Map<string, DocumentValidationResult>,
): Promise<void> {
  let rootDoc = docsByPath.get("README.md");
  const required = new Set<string>(REQUIRED_INDEX_READMES);

  for (const tsDomain of await listImmediateSubdirectories(
    path.resolve(rootDir, ".rules/typescript"),
  )) {
    required.add(`.rules/typescript/${tsDomain}/README.md`);
  }

  for (const skillCategory of await listImmediateSubdirectories(
    path.resolve(rootDir, ".skills"),
  )) {
    required.add(`.skills/${skillCategory}/README.md`);
  }

  for (const requiredReadme of [...required].sort()) {
    if (!docsByPath.has(requiredReadme)) {
      if (rootDoc === undefined) {
        rootDoc = {
          filePath: "README.md",
          kind: "index",
          schemaPath: "schemas/index.schema.json",
          valid: false,
          findings: [],
        };
        documents.push(rootDoc);
        docsByPath.set("README.md", rootDoc);
      }
      recordFinding(
        rootDoc,
        "/completeness",
        `Missing required directory index "${requiredReadme}".`,
      );
    }
  }
}

/**
 * Validates relative links across all non-README guides under `docs/guide/*.md`
 * and ensures `docs/guide/README.md` indexes every guide file.
 */
async function checkGuideIntegrity(
  rootDir: string,
  docsByPath: ReadonlyMap<string, DocumentValidationResult>,
  indexLinksByPath: ReadonlyMap<string, ReadonlySet<string>>,
): Promise<void> {
  const guideFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, "docs/guide"),
  );
  const guideRelPaths = guideFiles.map((filePath) =>
    toPosixRelative(rootDir, filePath),
  );

  checkReadmeCoversTargets(
    docsByPath,
    indexLinksByPath,
    "docs/guide/README.md",
    guideRelPaths,
  );

  const guideIndexDoc = docsByPath.get("docs/guide/README.md");
  if (guideIndexDoc === undefined) {
    return;
  }

  for (const fullPath of guideFiles) {
    const guideRelPath = toPosixRelative(rootDir, fullPath);
    const raw = await readFile(fullPath, "utf8");
    const findings: SchemaFinding[] = [];
    await collectValidatedRelativeLinks(
      rootDir,
      guideRelPath,
      raw,
      `/guides/${path.basename(guideRelPath)}`,
      findings,
    );
    for (const finding of findings) {
      recordFinding(guideIndexDoc, finding.instancePath, finding.message);
    }
  }
}

/**
 * Validates `docs/context/CONTEXT-MAP.md` as the single-source live registry
 * for all `CONTEXT.md` briefs and accepted `ADR-*.md` records.
 */
async function checkContextMapIntegrity(
  rootDir: string,
  docsByPath: ReadonlyMap<string, DocumentValidationResult>,
): Promise<void> {
  const contextIndexDoc = docsByPath.get("docs/context/README.md");
  if (contextIndexDoc === undefined) {
    return;
  }

  const contextMapRel = "docs/context/CONTEXT-MAP.md";
  const contextMapFull = path.resolve(rootDir, contextMapRel);
  if (!(await pathExists(contextMapFull))) {
    recordFinding(
      contextIndexDoc,
      "/context-map",
      `Missing required context map "${contextMapRel}".`,
    );
    return;
  }

  const raw = await readFile(contextMapFull, "utf8");
  const findings: SchemaFinding[] = [];
  const linkedTargets = await collectValidatedRelativeLinks(
    rootDir,
    contextMapRel,
    raw,
    "/context-map/links",
    findings,
  );

  for (const finding of findings) {
    recordFinding(contextIndexDoc, finding.instancePath, finding.message);
  }

  const contextFiles = await walkFiles(
    path.resolve(rootDir, "docs/context"),
    (name) => name === "CONTEXT.md",
  );
  for (const fullPath of contextFiles) {
    const relPath = toPosixRelative(rootDir, fullPath);
    if (!linkedTargets.has(relPath)) {
      recordFinding(
        contextIndexDoc,
        "/context-map/completeness",
        `Context map "${contextMapRel}" does not link to "${relPath}".`,
      );
    }
  }

  const adrFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, "docs/adr"),
  );
  for (const fullPath of adrFiles) {
    const relPath = toPosixRelative(rootDir, fullPath);
    if (!path.basename(relPath).startsWith("ADR-")) {
      continue;
    }
    const adrRaw = await readFile(fullPath, "utf8");
    const parsed = parseMarkdownFrontmatter(adrRaw);
    const status = parsed.hasFrontmatter
      ? getStringField(parsed.data, "status")
      : undefined;
    if (status === "accepted" && !linkedTargets.has(relPath)) {
      recordFinding(
        contextIndexDoc,
        "/context-map/completeness",
        `Context map "${contextMapRel}" does not link to accepted ADR "${relPath}".`,
      );
    }
  }
}

/**
 * Validates relative Markdown links inside root agent instruction files
 * (`AGENTS.md`, `CLAUDE.md`) when present, recording any broken links under
 * the root `README.md` validation result.
 */
export async function checkRootAgentInstructionLinks(
  rootDir: string,
  docsByPath: ReadonlyMap<string, DocumentValidationResult>,
): Promise<void> {
  const rootDoc = docsByPath.get("README.md");
  if (rootDoc === undefined) {
    return;
  }

  for (const fileRelPath of ROOT_AGENT_INSTRUCTION_FILES) {
    const fullPath = path.resolve(rootDir, fileRelPath);
    if (!(await pathExists(fullPath))) {
      continue;
    }
    const raw = await readFile(fullPath, "utf8");
    const findings: SchemaFinding[] = [];
    await collectValidatedRelativeLinks(
      rootDir,
      fileRelPath,
      raw,
      `/agent-instructions/${fileRelPath}`,
      findings,
    );
    for (const finding of findings) {
      recordFinding(rootDoc, finding.instancePath, finding.message);
    }
  }
}

/**
 * Enforces repository-wide index completeness, required category-hub presence,
 * `docs/guide/*.md` link health, `CONTEXT-MAP.md` single-source coverage, and
 * root agent instruction file link health.
 */
export async function validateIndexGraph(
  rootDir: string,
  documents: DocumentValidationResult[],
  indexLinksByPath: ReadonlyMap<string, ReadonlySet<string>>,
): Promise<void> {
  const docsByPath = new Map(documents.map((doc) => [doc.filePath, doc]));

  await checkRequiredIndexReadmes(rootDir, documents, docsByPath);

  // Root README must link all 10 top-level directories and the main usage guide.
  checkReadmeCoversTargets(docsByPath, indexLinksByPath, "README.md", [
    ".agents",
    ".evals",
    ".github",
    ".principles",
    ".rules",
    ".skills",
    ".templates",
    "docs",
    "docs/guide/HOME.md",
    "schemas",
    "scripts",
  ]);

  // .agents/README.md -> all registered AGENT.md specs.
  const agentSpecs = (
    await listAgentSpecFiles(path.resolve(rootDir, ".agents"))
  ).map((filePath) => toPosixRelative(rootDir, filePath));
  checkReadmeCoversTargets(
    docsByPath,
    indexLinksByPath,
    ".agents/README.md",
    agentSpecs,
  );

  // .evals/README.md -> all eval JSON suites.
  const evalSuites = (
    await listEvalJsonFiles(path.resolve(rootDir, ".evals"))
  ).map((filePath) => toPosixRelative(rootDir, filePath));
  checkReadmeCoversTargets(
    docsByPath,
    indexLinksByPath,
    ".evals/README.md",
    evalSuites,
  );

  // .github/README.md -> workflows, dependabot, and composite actions.
  const githubWorkflows = await walkFiles(
    path.resolve(rootDir, ".github/workflows"),
    (name) => name.endsWith(".yml") || name.endsWith(".yaml"),
  );
  const githubActions = await walkFiles(
    path.resolve(rootDir, ".github/actions"),
    (name) => name === "action.yml" || name === "action.yaml",
  );
  const githubTargets = [...githubWorkflows, ...githubActions].map((filePath) =>
    toPosixRelative(rootDir, filePath),
  );
  const dependabotPath = path.resolve(rootDir, ".github/dependabot.yaml");
  if (await pathExists(dependabotPath)) {
    githubTargets.push(".github/dependabot.yaml");
  }
  checkReadmeCoversTargets(
    docsByPath,
    indexLinksByPath,
    ".github/README.md",
    githubTargets.sort(),
  );

  // .principles/README.md -> all principle docs.
  const principles = (
    await listFlatMarkdownFiles(path.resolve(rootDir, ".principles"))
  ).map((filePath) => toPosixRelative(rootDir, filePath));
  checkReadmeCoversTargets(
    docsByPath,
    indexLinksByPath,
    ".principles/README.md",
    principles,
  );

  // .rules/README.md -> .principles/, global/, typescript/.
  checkReadmeCoversTargets(docsByPath, indexLinksByPath, ".rules/README.md", [
    ".principles",
    ".rules/global",
    ".rules/typescript",
  ]);

  // .rules/global/README.md -> all global rules.
  const globalRules = (
    await listFlatMarkdownFiles(path.resolve(rootDir, ".rules/global"))
  ).map((filePath) => toPosixRelative(rootDir, filePath));
  checkReadmeCoversTargets(
    docsByPath,
    indexLinksByPath,
    ".rules/global/README.md",
    globalRules,
  );

  // .rules/typescript/README.md -> domain subdirectories, and each domain -> its rules.
  const tsDomains = await listImmediateSubdirectories(
    path.resolve(rootDir, ".rules/typescript"),
  );
  checkReadmeCoversTargets(
    docsByPath,
    indexLinksByPath,
    ".rules/typescript/README.md",
    tsDomains.map((domain) => `.rules/typescript/${domain}`),
  );
  for (const domain of tsDomains) {
    const domainRules = (
      await listFlatMarkdownFiles(
        path.resolve(rootDir, ".rules/typescript", domain),
      )
    ).map((filePath) => toPosixRelative(rootDir, filePath));
    checkReadmeCoversTargets(
      docsByPath,
      indexLinksByPath,
      `.rules/typescript/${domain}/README.md`,
      domainRules,
    );
  }

  // .skills/README.md -> categories + all SKILL.md files; each category -> its skills.
  const skillCategories = await listImmediateSubdirectories(
    path.resolve(rootDir, ".skills"),
  );
  const allSkills = (
    await listSkillFiles(path.resolve(rootDir, ".skills"))
  ).map((filePath) => toPosixRelative(rootDir, filePath));
  checkReadmeCoversTargets(docsByPath, indexLinksByPath, ".skills/README.md", [
    ...skillCategories.map((category) => `.skills/${category}`),
    ...allSkills,
  ]);
  for (const category of skillCategories) {
    const categorySkills = (
      await listSkillFiles(path.resolve(rootDir, ".skills", category))
    ).map((filePath) => toPosixRelative(rootDir, filePath));
    checkReadmeCoversTargets(
      docsByPath,
      indexLinksByPath,
      `.skills/${category}/README.md`,
      categorySkills,
    );
  }

  // .templates/README.md -> all starter templates.
  const templates = (
    await listFlatMarkdownFiles(path.resolve(rootDir, ".templates"))
  ).map((filePath) => toPosixRelative(rootDir, filePath));
  checkReadmeCoversTargets(
    docsByPath,
    indexLinksByPath,
    ".templates/README.md",
    templates,
  );

  // schemas/README.md -> all JSON schemas.
  const schemaFiles = (
    await walkFiles(path.resolve(rootDir, "schemas"), (name) =>
      name.endsWith(".schema.json"),
    )
  ).map((filePath) => toPosixRelative(rootDir, filePath));
  checkReadmeCoversTargets(
    docsByPath,
    indexLinksByPath,
    "schemas/README.md",
    schemaFiles,
  );

  // scripts/README.md -> all top-level entrypoints and scripts/lib/ modules.
  const scriptFiles = (
    await walkFiles(path.resolve(rootDir, "scripts"), (name) =>
      name.endsWith(".ts"),
    )
  ).map((filePath) => toPosixRelative(rootDir, filePath));
  checkReadmeCoversTargets(
    docsByPath,
    indexLinksByPath,
    "scripts/README.md",
    scriptFiles,
  );

  // docs/README.md -> adr/, context/, guide/, tasks/.
  checkReadmeCoversTargets(docsByPath, indexLinksByPath, "docs/README.md", [
    "docs/adr",
    "docs/context",
    "docs/guide",
    "docs/tasks",
  ]);

  // docs/adr/README.md -> all ADR-*.md files.
  const adrFiles = (
    await listFlatMarkdownFiles(path.resolve(rootDir, "docs/adr"))
  )
    .map((filePath) => toPosixRelative(rootDir, filePath))
    .filter((relPath) => path.basename(relPath).startsWith("ADR-"));
  checkReadmeCoversTargets(
    docsByPath,
    indexLinksByPath,
    "docs/adr/README.md",
    adrFiles,
  );

  // docs/tasks/README.md -> all TASK.md plans.
  const taskPlans = (
    await walkFiles(
      path.resolve(rootDir, "docs/tasks"),
      (name) => name === "TASK.md",
    )
  ).map((filePath) => toPosixRelative(rootDir, filePath));
  checkReadmeCoversTargets(
    docsByPath,
    indexLinksByPath,
    "docs/tasks/README.md",
    taskPlans,
  );

  // docs/context/README.md -> delegates to CONTEXT-MAP.md.
  checkReadmeCoversTargets(
    docsByPath,
    indexLinksByPath,
    "docs/context/README.md",
    ["docs/context/CONTEXT-MAP.md"],
  );

  await checkGuideIntegrity(rootDir, docsByPath, indexLinksByPath);
  await checkContextMapIntegrity(rootDir, docsByPath);
  await checkRootAgentInstructionLinks(rootDir, docsByPath);
}
