import { readFile } from "node:fs/promises";
import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import { listFlatMarkdownFiles } from "../loaders/document-discovery.ts";
import type {
  DocumentValidationResult,
  SchemaFinding,
} from "../types/validation.ts";
import { pathExists, toPosixRelative } from "../utils/fs.ts";
import { extractRelativeMarkdownLinks } from "../utils/markdown-links.ts";

export const ROOT_AGENT_INSTRUCTION_FILES = ["AGENTS.md", "CLAUDE.md"] as const;

const DOCS_DIR = FACTORY_LAYOUT.roots.docs;

export interface IndexReadmeLinkResult {
  readonly findings: readonly SchemaFinding[];
  readonly linkedTargets: readonly string[];
}

export function normalizeRepoRel(repoRel: string): string {
  return repoRel.replace(/\/+$/, "");
}

export function recordValidationFinding(
  doc: DocumentValidationResult,
  instancePath: string,
  message: string,
): void {
  doc.findings.push({ instancePath, message });
  doc.valid = false;
}

/**
 * Verifies every relative Markdown link inside a single Markdown file resolves
 * to an existing filesystem path and returns all resolved repo-relative targets.
 */
export async function collectValidatedRelativeLinks(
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
 * Validates relative links across all non-README guides under `docs/guide/*.md`.
 */
export async function checkGuideLinks(
  rootDir: string,
  docsByPath: ReadonlyMap<string, DocumentValidationResult>,
): Promise<readonly string[]> {
  const guideFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, DOCS_DIR, "guide"),
  );
  const guideRelPaths = guideFiles.map((filePath) =>
    toPosixRelative(rootDir, filePath),
  );
  const guideIndexDoc = docsByPath.get(`${DOCS_DIR}/guide/README.md`);
  if (guideIndexDoc === undefined) {
    return guideRelPaths;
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
      recordValidationFinding(
        guideIndexDoc,
        finding.instancePath,
        finding.message,
      );
    }
  }

  return guideRelPaths;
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
      recordValidationFinding(rootDoc, finding.instancePath, finding.message);
    }
  }
}
