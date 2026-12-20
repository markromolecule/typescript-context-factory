import { readFile } from "node:fs/promises";
import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import { listFlatMarkdownFiles } from "../loaders/document-discovery.ts";
import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import type {
  DocumentValidationResult,
  SchemaFinding,
} from "../types/validation.ts";
import { pathExists, toPosixRelative, walkFiles } from "../utils/fs.ts";
import { getStringField } from "../utils/records.ts";
import {
  collectValidatedRelativeLinks,
  recordValidationFinding,
} from "./readme-link-integrity.ts";

const DOCS_DIR = FACTORY_LAYOUT.roots.docs;
const ARCHIVED_STATUSES = new Set(["shipped", "archived"]);

/**
 * Validates `docs/context/CONTEXT-MAP.md` (active contexts) and optional
 * `docs/context/ARCHIVE.md` (shipped/archived contexts) as the combined
 * registry for all `CONTEXT.md` briefs and accepted `ADR-*.md` records (ADR-0013).
 */
export async function checkContextMapIntegrity(
  rootDir: string,
  docsByPath: ReadonlyMap<string, DocumentValidationResult>,
): Promise<void> {
  const contextIndexDoc = docsByPath.get(`${DOCS_DIR}/context/README.md`);
  if (contextIndexDoc === undefined) {
    return;
  }

  const contextMapRel = `${DOCS_DIR}/context/CONTEXT-MAP.md`;
  const contextMapFull = path.resolve(rootDir, contextMapRel);
  if (!(await pathExists(contextMapFull))) {
    recordValidationFinding(
      contextIndexDoc,
      "/context-map",
      `Missing required context map "${contextMapRel}".`,
    );
    return;
  }

  const mapFindings: SchemaFinding[] = [];
  const activeLinks = await collectValidatedRelativeLinks(
    rootDir,
    contextMapRel,
    await readFile(contextMapFull, "utf8"),
    "/context-map/links",
    mapFindings,
  );
  for (const finding of mapFindings) {
    recordValidationFinding(
      contextIndexDoc,
      finding.instancePath,
      finding.message,
    );
  }

  const archiveRel = `${DOCS_DIR}/context/ARCHIVE.md`;
  const archiveFull = path.resolve(rootDir, archiveRel);
  let archiveLinks = new Set<string>();
  if (await pathExists(archiveFull)) {
    const archiveFindings: SchemaFinding[] = [];
    archiveLinks = await collectValidatedRelativeLinks(
      rootDir,
      archiveRel,
      await readFile(archiveFull, "utf8"),
      "/context-archive/links",
      archiveFindings,
    );
    for (const finding of archiveFindings) {
      recordValidationFinding(
        contextIndexDoc,
        finding.instancePath,
        finding.message,
      );
    }
  }

  const contextFiles = await walkFiles(
    path.resolve(rootDir, DOCS_DIR, "context"),
    (name) => name === "CONTEXT.md",
  );
  for (const fullPath of contextFiles) {
    const relPath = toPosixRelative(rootDir, fullPath);
    const parsed = parseMarkdownFrontmatter(await readFile(fullPath, "utf8"));
    const status = parsed.hasFrontmatter
      ? getStringField(parsed.data, "status")
      : undefined;
    const inActive = activeLinks.has(relPath);
    const inArchive = archiveLinks.has(relPath);

    if (inActive && inArchive) {
      recordValidationFinding(
        contextIndexDoc,
        "/context-map/completeness",
        `Context "${relPath}" is listed in both "${contextMapRel}" and "${archiveRel}".`,
      );
      continue;
    }

    if (status !== undefined && ARCHIVED_STATUSES.has(status)) {
      if (!inArchive && !inActive) {
        recordValidationFinding(
          contextIndexDoc,
          "/context-archive/completeness",
          `Archived context "${relPath}" (${status}) must be linked in "${archiveRel}".`,
        );
      } else if (inActive) {
        recordValidationFinding(
          contextIndexDoc,
          "/context-archive/completeness",
          `Context "${relPath}" has terminal status "${status}" and should be archived in "${archiveRel}" instead of "${contextMapRel}".`,
        );
      }
      continue;
    }

    if (!inActive && !inArchive) {
      recordValidationFinding(
        contextIndexDoc,
        "/context-map/completeness",
        `Context map "${contextMapRel}" does not link to "${relPath}".`,
      );
    }
  }

  const adrFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, DOCS_DIR, "adr"),
  );
  for (const fullPath of adrFiles) {
    const relPath = toPosixRelative(rootDir, fullPath);
    if (!path.basename(relPath).startsWith("ADR-")) {
      continue;
    }
    const parsed = parseMarkdownFrontmatter(await readFile(fullPath, "utf8"));
    const status = parsed.hasFrontmatter
      ? getStringField(parsed.data, "status")
      : undefined;
    if (
      status === "accepted" &&
      !activeLinks.has(relPath) &&
      !archiveLinks.has(relPath)
    ) {
      recordValidationFinding(
        contextIndexDoc,
        "/context-map/completeness",
        `Accepted ADR "${relPath}" is not linked in "${contextMapRel}" or "${archiveRel}".`,
      );
    }
  }
}
