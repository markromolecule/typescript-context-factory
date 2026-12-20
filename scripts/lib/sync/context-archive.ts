import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import {
  pathExists,
  todayIsoDate,
  toPosix,
  toPosixRelative,
} from "../utils/fs.ts";
import { getStringField } from "../utils/records.ts";

export type ArchiveStatus = "shipped" | "archived";

export interface ArchiveContextOptions {
  readonly cwd: string;
  readonly contextPath: string;
  readonly status?: ArchiveStatus;
  readonly dryRun?: boolean;
  readonly date?: string;
}

export interface ArchiveContextResult {
  readonly contextRelPath: string;
  readonly status: ArchiveStatus;
  readonly contextUpdated: boolean;
  readonly mapUpdated: boolean;
  readonly archiveUpdated: boolean;
}

const ARCHIVE_HEADER = (date: string): string => `---
title: Archived Feature Contexts
type: context-archive
updated: ${date}
---

# Archived Feature Contexts

Completed and archived feature contexts moved out of [\`CONTEXT-MAP.md\`](./CONTEXT-MAP.md) so the active map stays ≤ 60 lines (ADR-0013).

## Shipped & Archived Contexts

| Feature | Status | Context Brief | Task Plan | Task Branch | Owner Agent |
| ------- | ------ | ------------- | --------- | ----------- | ----------- |
`;

function updateFrontmatterStatus(
  raw: string,
  nextStatus: ArchiveStatus,
): string {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    throw new Error("CONTEXT.md is missing YAML frontmatter.");
  }
  const closingIndex = normalized.indexOf("\n---\n", 4);
  if (closingIndex === -1) {
    throw new Error("CONTEXT.md has unterminated YAML frontmatter.");
  }
  const header = normalized.slice(0, closingIndex);
  const tail = normalized.slice(closingIndex);
  const updatedHeader = /^status:\s*.+$/m.test(header)
    ? header.replace(/^status:\s*.+$/m, `status: ${nextStatus}`)
    : `${header}\nstatus: ${nextStatus}`;
  return `${updatedHeader}${tail}`;
}

function updateRowStatusCell(row: string, status: ArchiveStatus): string {
  const cells = row.split("|");
  if (cells.length >= 4) {
    cells[2] = ` \`${status}\` `;
    return cells.join("|");
  }
  return row;
}

function updateUpdatedFrontmatter(raw: string, date: string): string {
  return /^updated:\s*.+$/m.test(raw)
    ? raw.replace(/^updated:\s*.+$/m, `updated: ${date}`)
    : raw;
}

/**
 * Transitions a `CONTEXT.md` brief to `shipped` or `archived` and moves its
 * pointer row from `docs/context/CONTEXT-MAP.md` into `docs/context/ARCHIVE.md`.
 */
export async function archiveContextBrief(
  options: ArchiveContextOptions,
): Promise<ArchiveContextResult> {
  const status: ArchiveStatus = options.status ?? "shipped";
  const dryRun = options.dryRun ?? false;
  const date = options.date ?? todayIsoDate();
  const fullContextPath = path.resolve(options.cwd, options.contextPath);
  const contextRelPath = toPosixRelative(options.cwd, fullContextPath);

  if (!(await pathExists(fullContextPath))) {
    throw new Error(`CONTEXT.md not found at "${contextRelPath}".`);
  }

  const contextRaw = await readFile(fullContextPath, "utf8");
  const parsed = parseMarkdownFrontmatter(contextRaw);
  if (!parsed.hasFrontmatter) {
    throw new Error(`Missing YAML frontmatter in "${contextRelPath}".`);
  }

  const feature =
    getStringField(parsed.data, "feature") ??
    path.basename(path.dirname(fullContextPath));
  const owner = getStringField(parsed.data, "owner") ?? "pm-agent";
  const nextContextRaw = updateFrontmatterStatus(contextRaw, status);
  const contextUpdated = nextContextRaw !== contextRaw.replace(/\r\n/g, "\n");

  const contextRoot = path.resolve(
    options.cwd,
    FACTORY_LAYOUT.roots.docs,
    "context",
  );
  const contextMapPath = path.join(contextRoot, "CONTEXT-MAP.md");
  const archivePath = path.join(contextRoot, "ARCHIVE.md");
  const relativeFromContextDir = `./${toPosix(path.relative(contextRoot, fullContextPath))}`;
  const linkToken = `(${relativeFromContextDir})`;

  let extractedRow: string | undefined;
  let mapUpdated = false;

  if (await pathExists(contextMapPath)) {
    const mapRaw = (await readFile(contextMapPath, "utf8")).replace(
      /\r\n/g,
      "\n",
    );
    const lines = mapRaw.split("\n");
    const keptLines: string[] = [];

    for (const line of lines) {
      if (line.trim().startsWith("|") && line.includes(linkToken)) {
        extractedRow = updateRowStatusCell(line, status);
        continue;
      }
      keptLines.push(line);
    }

    if (extractedRow !== undefined) {
      const nextMapRaw = updateUpdatedFrontmatter(keptLines.join("\n"), date);
      mapUpdated = nextMapRaw !== mapRaw;
      if (mapUpdated && !dryRun) {
        await writeFile(contextMapPath, nextMapRaw, "utf8");
      }
    }
  }

  const archiveRow =
    extractedRow ??
    `| \`${feature}\` | \`${status}\` | [\`${relativeFromContextDir.slice(2)}\`](${relativeFromContextDir}) | \`—\` | \`—\` | \`${owner}\` |`;

  const existingArchive = (await pathExists(archivePath))
    ? (await readFile(archivePath, "utf8")).replace(/\r\n/g, "\n")
    : ARCHIVE_HEADER(date);

  const archiveLines = existingArchive.trimEnd().split("\n");
  let replacedExisting = false;
  const nextArchiveLines = archiveLines.map((line) => {
    if (line.trim().startsWith("|") && line.includes(linkToken)) {
      replacedExisting = true;
      return extractedRow ?? updateRowStatusCell(line, status);
    }
    return line;
  });

  if (!replacedExisting) {
    nextArchiveLines.push(archiveRow);
  }

  const nextArchiveRaw = `${updateUpdatedFrontmatter(nextArchiveLines.join("\n"), date)}\n`;
  const archiveUpdated =
    !(await pathExists(archivePath)) || nextArchiveRaw !== existingArchive;

  if (!dryRun) {
    if (contextUpdated) {
      await writeFile(fullContextPath, nextContextRaw, "utf8");
    }
    if (archiveUpdated) {
      await writeFile(archivePath, nextArchiveRaw, "utf8");
    }
  }

  return {
    contextRelPath,
    status,
    contextUpdated,
    mapUpdated,
    archiveUpdated,
  };
}
