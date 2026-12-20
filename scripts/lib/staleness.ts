import { readFile } from "node:fs/promises";
import path from "node:path";

import { FACTORY_LAYOUT } from "./config/layout.ts";
import { listFlatMarkdownFiles } from "./loaders/document-discovery.ts";
import { parseMarkdownFrontmatter } from "./parsers/frontmatter.ts";
import { toPosixRelative, walkFiles } from "./utils/fs.ts";
import { getStringField } from "./utils/records.ts";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 86_400_000;

export const DEFAULT_MAX_DRAFT_DAYS = 14;

export interface StalenessFinding {
  readonly kind: "principle-review" | "stale-context" | "parse-error";
  readonly filePath: string;
  readonly message: string;
}

export interface StalenessReport {
  readonly asOf: string;
  readonly maxDraftDays: number;
  readonly principlesChecked: number;
  readonly contextsChecked: number;
  readonly findings: readonly StalenessFinding[];
}

export function parseIsoUtcMs(isoDate: string): number | undefined {
  if (!ISO_DATE_PATTERN.test(isoDate)) {
    return undefined;
  }
  const parsed = Date.parse(`${isoDate}T00:00:00.000Z`);
  if (Number.isNaN(parsed)) {
    return undefined;
  }
  const roundTrip = new Date(parsed).toISOString().slice(0, 10);
  return roundTrip === isoDate ? parsed : undefined;
}

function readDateField(data: unknown, key: string): string | undefined {
  const asString = getStringField(data, key);
  if (asString !== undefined) {
    return asString;
  }
  if (typeof data !== "object" || data === null) {
    return undefined;
  }
  const entry = Object.entries(data).find(([entryKey]) => entryKey === key);
  if (entry !== undefined && entry[1] instanceof Date) {
    return entry[1].toISOString().slice(0, 10);
  }
  return undefined;
}

async function checkPrincipleReviews(
  rootDir: string,
  asOfDate: string,
  asOfMs: number,
  findings: StalenessFinding[],
): Promise<number> {
  const principleFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, FACTORY_LAYOUT.roots.principles),
  );

  for (const fullPath of principleFiles) {
    const filePath = toPosixRelative(rootDir, fullPath);
    try {
      const parsed = parseMarkdownFrontmatter(await readFile(fullPath, "utf8"));
      if (!parsed.hasFrontmatter) {
        continue;
      }
      const reviewAfter = readDateField(parsed.data, "reviewAfter");
      if (reviewAfter === undefined) {
        continue;
      }
      const reviewMs = parseIsoUtcMs(reviewAfter);
      if (reviewMs === undefined) {
        findings.push({
          kind: "parse-error",
          filePath,
          message: `Invalid reviewAfter date "${reviewAfter}".`,
        });
        continue;
      }
      if (reviewMs < asOfMs) {
        const overdueDays = Math.floor((asOfMs - reviewMs) / MS_PER_DAY);
        findings.push({
          kind: "principle-review",
          filePath,
          message: `Principle reviewAfter (${reviewAfter}) is overdue by ${overdueDays} day(s) as of ${asOfDate}.`,
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      findings.push({ kind: "parse-error", filePath, message });
    }
  }

  return principleFiles.length;
}

async function checkStaleContexts(
  rootDir: string,
  asOfDate: string,
  asOfMs: number,
  maxDraftDays: number,
  findings: StalenessFinding[],
): Promise<number> {
  const contextFiles = await walkFiles(
    path.resolve(rootDir, FACTORY_LAYOUT.roots.docs, "context"),
    (name) => name === "CONTEXT.md",
  );

  for (const fullPath of contextFiles) {
    const filePath = toPosixRelative(rootDir, fullPath);
    try {
      const parsed = parseMarkdownFrontmatter(await readFile(fullPath, "utf8"));
      if (!parsed.hasFrontmatter) {
        continue;
      }
      const status = getStringField(parsed.data, "status");
      if (status !== "draft" && status !== "grilling") {
        continue;
      }
      const createdDate = readDateField(parsed.data, "date");
      if (createdDate === undefined) {
        continue;
      }
      const createdMs = parseIsoUtcMs(createdDate);
      if (createdMs === undefined) {
        findings.push({
          kind: "parse-error",
          filePath,
          message: `Invalid CONTEXT.md date "${createdDate}".`,
        });
        continue;
      }
      const ageDays = Math.floor((asOfMs - createdMs) / MS_PER_DAY);
      if (ageDays > maxDraftDays) {
        findings.push({
          kind: "stale-context",
          filePath,
          message: `Context has been in "${status}" since ${createdDate} (${ageDays} day(s) > ${maxDraftDays}-day limit as of ${asOfDate}).`,
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      findings.push({ kind: "parse-error", filePath, message });
    }
  }

  return contextFiles.length;
}

/**
 * Checks expired principle `reviewAfter` dates and stalled `draft`/`grilling`
 * `CONTEXT.md` briefs as of `asOfDate`.
 */
export async function checkRepositoryStaleness(
  rootDir: string,
  asOfDate: string,
  maxDraftDays: number = DEFAULT_MAX_DRAFT_DAYS,
): Promise<StalenessReport> {
  const asOfMs = parseIsoUtcMs(asOfDate);
  if (asOfMs === undefined) {
    throw new Error(
      `Invalid --as-of date "${asOfDate}". Expected YYYY-MM-DD format.`,
    );
  }

  const findings: StalenessFinding[] = [];
  const principlesChecked = await checkPrincipleReviews(
    rootDir,
    asOfDate,
    asOfMs,
    findings,
  );
  const contextsChecked = await checkStaleContexts(
    rootDir,
    asOfDate,
    asOfMs,
    maxDraftDays,
    findings,
  );

  return {
    asOf: asOfDate,
    maxDraftDays,
    principlesChecked,
    contextsChecked,
    findings,
  };
}
