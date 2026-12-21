import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import {
  listImmediateSubdirectories,
  REQUIRED_INDEX_READMES,
} from "../loaders/document-discovery.ts";
import { collectIndexTargets } from "../loaders/index-targets.ts";
import type { DocumentValidationResult } from "../types/validation.ts";
import { pathExists } from "../utils/fs.ts";
import { checkContextMapIntegrity } from "./context-map-integrity.ts";
import {
  checkGuideLinks,
  checkRootAgentInstructionLinks,
  normalizeRepoRel,
  recordValidationFinding,
  ROOT_AGENT_INSTRUCTION_FILES,
  validateIndexReadmeLinks,
  type IndexReadmeLinkResult,
} from "./readme-link-integrity.ts";

export {
  checkRootAgentInstructionLinks,
  ROOT_AGENT_INSTRUCTION_FILES,
  validateIndexReadmeLinks,
  type IndexReadmeLinkResult,
};

const {
  docs: DOCS_DIR,
  rules: RULES_DIR,
  schemas: SCHEMAS_DIR,
  skills: SKILLS_DIR,
} = FACTORY_LAYOUT.roots;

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
      recordValidationFinding(
        doc,
        "/completeness",
        `Index "${readmePath}" does not link to "${targetPath}".`,
      );
    }
  }
}

function ensureRootDoc(
  documents: DocumentValidationResult[],
  docsByPath: Map<string, DocumentValidationResult>,
): DocumentValidationResult {
  const existing = docsByPath.get("README.md");
  if (existing !== undefined) {
    return existing;
  }
  const created: DocumentValidationResult = {
    filePath: "README.md",
    kind: "index",
    schemaPath: `${SCHEMAS_DIR}/index.schema.json`,
    valid: false,
    findings: [],
  };
  documents.push(created);
  docsByPath.set("README.md", created);
  return created;
}

// Rejects `.github/README.md` because GitHub gives it precedence over root
// `README.md` on the repository homepage (`ADR-0016`).
export async function checkForbiddenGithubReadme(
  rootDir: string,
  documents: DocumentValidationResult[],
  docsByPath: Map<string, DocumentValidationResult>,
): Promise<void> {
  const forbiddenRel = `${FACTORY_LAYOUT.roots.github}/README.md`;
  if (
    docsByPath.has(forbiddenRel) ||
    (await pathExists(path.resolve(rootDir, forbiddenRel)))
  ) {
    recordValidationFinding(
      ensureRootDoc(documents, docsByPath),
      "/github-readme",
      `Forbidden "${forbiddenRel}" shadows root "README.md" on GitHub; use "${FACTORY_LAYOUT.roots.githubIndex}" instead.`,
    );
  }
}

async function checkRequiredIndexReadmes(
  rootDir: string,
  documents: DocumentValidationResult[],
  docsByPath: Map<string, DocumentValidationResult>,
): Promise<void> {
  const required = new Set<string>(REQUIRED_INDEX_READMES);

  for (const tsDomain of await listImmediateSubdirectories(
    path.resolve(rootDir, RULES_DIR, "typescript"),
  )) {
    required.add(`${RULES_DIR}/typescript/${tsDomain}/README.md`);
  }

  for (const skillCategory of await listImmediateSubdirectories(
    path.resolve(rootDir, SKILLS_DIR),
  )) {
    required.add(`${SKILLS_DIR}/${skillCategory}/README.md`);
  }

  for (const requiredReadme of [...required].sort()) {
    if (!docsByPath.has(requiredReadme)) {
      recordValidationFinding(
        ensureRootDoc(documents, docsByPath),
        "/completeness",
        `Missing required directory index "${requiredReadme}".`,
      );
    }
  }
}

/**
 * Enforces repository-wide index completeness, required category-hub presence,
 * `.github/README.md` shadowing protection, `docs/guide/*.md` link health,
 * `CONTEXT-MAP.md` single-source coverage, and root agent instruction file link health.
 */
export async function validateIndexGraph(
  rootDir: string,
  documents: DocumentValidationResult[],
  indexLinksByPath: ReadonlyMap<string, ReadonlySet<string>>,
): Promise<void> {
  const docsByPath = new Map(documents.map((doc) => [doc.filePath, doc]));

  await checkForbiddenGithubReadme(rootDir, documents, docsByPath);
  await checkRequiredIndexReadmes(rootDir, documents, docsByPath);

  const expectedTargetsByIndex = await collectIndexTargets(rootDir);
  for (const [readmePath, expectedTargets] of expectedTargetsByIndex) {
    checkReadmeCoversTargets(
      docsByPath,
      indexLinksByPath,
      readmePath,
      expectedTargets,
    );
  }

  const guideRelPaths = await checkGuideLinks(rootDir, docsByPath);
  checkReadmeCoversTargets(
    docsByPath,
    indexLinksByPath,
    `${DOCS_DIR}/guide/README.md`,
    guideRelPaths,
  );
  await checkContextMapIntegrity(rootDir, docsByPath);
  await checkRootAgentInstructionLinks(rootDir, docsByPath);
}
