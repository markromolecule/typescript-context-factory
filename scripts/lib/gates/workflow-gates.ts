import { readFile } from "node:fs/promises";
import path from "node:path";

import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import { pathExists, toPosix, toPosixRelative } from "../utils/fs.ts";
import { extractRelativeMarkdownLinks } from "../utils/markdown-links.ts";
import { getStringField } from "../utils/records.ts";

export type GateKind = "pre-plan" | "pre-execute" | "pre-ship";

export interface GateFinding {
  readonly code: string;
  readonly message: string;
  readonly filePath?: string;
}

export interface GateResult {
  readonly gate: GateKind;
  readonly passed: boolean;
  readonly errors: readonly GateFinding[];
  readonly warnings: readonly GateFinding[];
}

export const LINE_BUDGETS = {
  contextMap: 60,
  context: 120,
  adr: 80,
  task: 70,
} as const;

const PROTECTED_BRANCHES = new Set(["main", "master"]);

const ALLOWED_COMMIT_TYPES =
  "feat|fix|docs|refactor|perf|test|build|ci|chore|revert";

const CONVENTIONAL_HEADER_PATTERN = new RegExp(
  `^(?:${ALLOWED_COMMIT_TYPES})(?:\\([a-z0-9][a-z0-9/-]*\\))?!?: (?:[a-z0-9]|[A-Z]{2,}[A-Z0-9-]*\\b).+$`,
);

const SAFE_ENV_FILENAMES = new Set([
  ".env.example",
  ".env.sample",
  ".env.template",
  ".env.schema",
]);

const SECRET_FILENAME_PATTERNS = [
  /^\.env(?:\..+)?$/,
  /\.(?:pem|key|p12|pfx|jks)$/,
  /^id_(?:rsa|dsa|ecdsa|ed25519)$/,
  /^(?:credentials|secrets)\.json$/,
] as const;

function countLines(raw: string): number {
  const normalized = raw.replace(/\r\n/g, "\n");
  return normalized.endsWith("\n")
    ? normalized.slice(0, -1).split("\n").length
    : normalized.split("\n").length;
}

/**
 * Validates a commit subject or PR title against `.rules/global/git-commit.md`:
 * allowed type, optional lowercase scope, optional `!`, lowercase or acronym
 * start, <= 72 characters, and no trailing period.
 */
export function isConventionalCommitSubject(subject: string): boolean {
  const trimmed = subject.trim();
  if (trimmed.length === 0 || trimmed.length > 72) {
    return false;
  }
  if (trimmed.endsWith(".")) {
    return false;
  }
  return CONVENTIONAL_HEADER_PATTERN.test(trimmed);
}

/**
 * Returns true when a repo-relative path looks like an unencrypted secret,
 * private key, or `.env` file (excluding `.env.example` / `.env.sample`).
 */
export function isSecretFilename(filePath: string): boolean {
  const normalized = toPosix(filePath);
  const baseName = path.posix.basename(normalized).toLowerCase();
  if (SAFE_ENV_FILENAMES.has(baseName)) {
    return false;
  }
  return SECRET_FILENAME_PATTERNS.some((pattern) => pattern.test(baseName));
}

function finalizeGateResult(
  gate: GateKind,
  errors: GateFinding[],
  warnings: GateFinding[],
  strict: boolean,
): GateResult {
  const effectiveErrors = strict ? [...errors, ...warnings] : errors;
  const effectiveWarnings = strict ? [] : warnings;
  return {
    gate,
    passed: effectiveErrors.length === 0,
    errors: effectiveErrors,
    warnings: effectiveWarnings,
  };
}

export interface PrePlanGateOptions {
  readonly cwd: string;
  readonly contextPath: string;
  readonly strict?: boolean;
}

/**
 * Verifies pre-plan invariants: `CONTEXT.md` is `status: ready`,
 * `grill_status` is `completed` or `user-opted-out`, and all linked ADRs
 * exist with `status: accepted`. Warns on soft line budgets unless `strict`.
 */
export async function checkPrePlanGate(
  options: PrePlanGateOptions,
): Promise<GateResult> {
  const errors: GateFinding[] = [];
  const warnings: GateFinding[] = [];
  const fullContextPath = path.resolve(options.cwd, options.contextPath);
  const relContextPath = toPosixRelative(options.cwd, fullContextPath);

  if (!(await pathExists(fullContextPath))) {
    errors.push({
      code: "missing-context",
      filePath: relContextPath,
      message: `CONTEXT.md not found at "${relContextPath}".`,
    });
    return finalizeGateResult(
      "pre-plan",
      errors,
      warnings,
      options.strict ?? false,
    );
  }

  const raw = await readFile(fullContextPath, "utf8");
  const parsed = parseMarkdownFrontmatter(raw);
  if (!parsed.hasFrontmatter) {
    errors.push({
      code: "missing-frontmatter",
      filePath: relContextPath,
      message: `Missing YAML frontmatter in "${relContextPath}".`,
    });
    return finalizeGateResult(
      "pre-plan",
      errors,
      warnings,
      options.strict ?? false,
    );
  }

  const status = getStringField(parsed.data, "status");
  if (status !== "ready") {
    errors.push({
      code: "context-not-ready",
      filePath: relContextPath,
      message: `CONTEXT.md status is "${status ?? "missing"}" (must be "ready").`,
    });
  }

  const grillStatus = getStringField(parsed.data, "grill_status");
  if (grillStatus !== "completed" && grillStatus !== "user-opted-out") {
    errors.push({
      code: "grill-pending",
      filePath: relContextPath,
      message: `CONTEXT.md grill_status is "${grillStatus ?? "missing"}" (must be "completed" or "user-opted-out").`,
    });
  }

  const contextLines = countLines(raw);
  if (contextLines > LINE_BUDGETS.context) {
    warnings.push({
      code: "line-budget",
      filePath: relContextPath,
      message: `CONTEXT.md has ${contextLines} lines (budget: <= ${LINE_BUDGETS.context}).`,
    });
  }

  // Check linked CONTEXT-MAP.md line budget when present.
  const contextDir = path.dirname(fullContextPath);
  const contextMapField = getStringField(parsed.data, "contextMap");
  if (contextMapField !== undefined) {
    const contextMapPath = path.resolve(contextDir, contextMapField);
    if (await pathExists(contextMapPath)) {
      const mapRaw = await readFile(contextMapPath, "utf8");
      const mapLines = countLines(mapRaw);
      if (mapLines > LINE_BUDGETS.contextMap) {
        warnings.push({
          code: "line-budget",
          filePath: toPosixRelative(options.cwd, contextMapPath),
          message: `CONTEXT-MAP.md has ${mapLines} lines (budget: <= ${LINE_BUDGETS.contextMap}).`,
        });
      }
    }
  }

  // Verify every linked ADR exists, is `status: accepted`, and check its line budget.
  for (const link of extractRelativeMarkdownLinks(parsed.body)) {
    const resolved = path.resolve(contextDir, link);
    const baseName = path.basename(resolved);
    if (!baseName.startsWith("ADR-") || !baseName.endsWith(".md")) {
      continue;
    }
    const relAdrPath = toPosixRelative(options.cwd, resolved);
    if (!(await pathExists(resolved))) {
      errors.push({
        code: "missing-adr",
        filePath: relAdrPath,
        message: `Linked ADR "${relAdrPath}" does not exist.`,
      });
      continue;
    }

    const adrRaw = await readFile(resolved, "utf8");
    const adrParsed = parseMarkdownFrontmatter(adrRaw);
    const adrStatus = adrParsed.hasFrontmatter
      ? getStringField(adrParsed.data, "status")
      : undefined;
    if (adrStatus !== "accepted") {
      errors.push({
        code: "adr-not-accepted",
        filePath: relAdrPath,
        message: `Linked ADR "${relAdrPath}" has status "${adrStatus ?? "missing"}" (must be "accepted").`,
      });
    }

    const adrLines = countLines(adrRaw);
    if (adrLines > LINE_BUDGETS.adr) {
      warnings.push({
        code: "line-budget",
        filePath: relAdrPath,
        message: `ADR "${relAdrPath}" has ${adrLines} lines (budget: <= ${LINE_BUDGETS.adr}).`,
      });
    }
  }

  return finalizeGateResult(
    "pre-plan",
    errors,
    warnings,
    options.strict ?? false,
  );
}

export interface PreExecuteGateOptions {
  readonly cwd: string;
  readonly taskPath: string;
  readonly currentBranch: string | undefined;
  readonly strict?: boolean;
}

/**
 * Verifies pre-execute invariants: `TASK.md` exists, is approved (not `draft`),
 * declares `task_branch`, and active Git `HEAD` matches `task_branch` (never `main`/`master`).
 */
export async function checkPreExecuteGate(
  options: PreExecuteGateOptions,
): Promise<GateResult> {
  const errors: GateFinding[] = [];
  const warnings: GateFinding[] = [];
  const fullTaskPath = path.resolve(options.cwd, options.taskPath);
  const relTaskPath = toPosixRelative(options.cwd, fullTaskPath);

  if (!(await pathExists(fullTaskPath))) {
    errors.push({
      code: "missing-task",
      filePath: relTaskPath,
      message: `TASK.md not found at "${relTaskPath}".`,
    });
    return finalizeGateResult(
      "pre-execute",
      errors,
      warnings,
      options.strict ?? false,
    );
  }

  const raw = await readFile(fullTaskPath, "utf8");
  const parsed = parseMarkdownFrontmatter(raw);
  if (!parsed.hasFrontmatter) {
    errors.push({
      code: "missing-frontmatter",
      filePath: relTaskPath,
      message: `Missing YAML frontmatter in "${relTaskPath}".`,
    });
    return finalizeGateResult(
      "pre-execute",
      errors,
      warnings,
      options.strict ?? false,
    );
  }

  const status = getStringField(parsed.data, "status");
  if (status !== "approved" && status !== "in-progress" && status !== "done") {
    errors.push({
      code: "task-not-approved",
      filePath: relTaskPath,
      message: `TASK.md status is "${status ?? "missing"}" (must be "approved" or "in-progress" before execution).`,
    });
  }

  const taskBranch = getStringField(parsed.data, "task_branch");
  if (taskBranch === undefined || taskBranch.trim().length === 0) {
    errors.push({
      code: "missing-task-branch",
      filePath: relTaskPath,
      message: `TASK.md is missing required "task_branch" frontmatter.`,
    });
  }

  if (
    options.currentBranch === undefined ||
    options.currentBranch.trim().length === 0
  ) {
    errors.push({
      code: "detached-head",
      message: "Git HEAD is detached; switch to the task branch first.",
    });
  } else if (PROTECTED_BRANCHES.has(options.currentBranch)) {
    errors.push({
      code: "protected-branch",
      message: `Refusing to execute on protected branch "${options.currentBranch}".`,
    });
  } else if (taskBranch !== undefined && options.currentBranch !== taskBranch) {
    errors.push({
      code: "branch-mismatch",
      filePath: relTaskPath,
      message: `Active branch "${options.currentBranch}" does not match TASK.md task_branch "${taskBranch}".`,
    });
  }

  const taskLines = countLines(raw);
  if (taskLines > LINE_BUDGETS.task) {
    warnings.push({
      code: "line-budget",
      filePath: relTaskPath,
      message: `TASK.md has ${taskLines} lines (budget: <= ${LINE_BUDGETS.task}).`,
    });
  }

  return finalizeGateResult(
    "pre-execute",
    errors,
    warnings,
    options.strict ?? false,
  );
}

export interface PreShipGateOptions {
  readonly cwd: string;
  readonly taskPath?: string | undefined;
  readonly currentBranch: string | undefined;
  readonly commitSubjects: readonly string[];
  readonly stagedFiles: readonly string[];
  readonly strict?: boolean | undefined;
}

/**
 * Verifies pre-ship invariants: branch isolation (never `main`/`master`, matches
 * `TASK.md` `task_branch` when provided), every branch commit subject obeys
 * `.rules/global/git-commit.md`, and zero secret/`.env` files are staged.
 */
export async function checkPreShipGate(
  options: PreShipGateOptions,
): Promise<GateResult> {
  const errors: GateFinding[] = [];
  const warnings: GateFinding[] = [];

  if (
    options.currentBranch === undefined ||
    options.currentBranch.trim().length === 0
  ) {
    errors.push({
      code: "detached-head",
      message: "Git HEAD is detached; cannot ship.",
    });
  } else if (PROTECTED_BRANCHES.has(options.currentBranch)) {
    errors.push({
      code: "protected-branch",
      message: `Refusing to ship from protected branch "${options.currentBranch}".`,
    });
  }

  if (options.taskPath !== undefined) {
    const fullTaskPath = path.resolve(options.cwd, options.taskPath);
    const relTaskPath = toPosixRelative(options.cwd, fullTaskPath);
    if (!(await pathExists(fullTaskPath))) {
      errors.push({
        code: "missing-task",
        filePath: relTaskPath,
        message: `TASK.md not found at "${relTaskPath}".`,
      });
    } else {
      const raw = await readFile(fullTaskPath, "utf8");
      const parsed = parseMarkdownFrontmatter(raw);
      const taskBranch = parsed.hasFrontmatter
        ? getStringField(parsed.data, "task_branch")
        : undefined;
      if (
        taskBranch !== undefined &&
        options.currentBranch !== undefined &&
        options.currentBranch !== taskBranch
      ) {
        errors.push({
          code: "branch-mismatch",
          filePath: relTaskPath,
          message: `Active branch "${options.currentBranch}" does not match TASK.md task_branch "${taskBranch}".`,
        });
      }
      const taskLines = countLines(raw);
      if (taskLines > LINE_BUDGETS.task) {
        warnings.push({
          code: "line-budget",
          filePath: relTaskPath,
          message: `TASK.md has ${taskLines} lines (budget: <= ${LINE_BUDGETS.task}).`,
        });
      }
    }
  }

  for (const subject of options.commitSubjects) {
    if (!isConventionalCommitSubject(subject)) {
      errors.push({
        code: "invalid-commit-subject",
        message: `Commit subject violates Conventional Commits (.rules/global/git-commit.md): "${subject}"`,
      });
    }
  }

  for (const stagedFile of options.stagedFiles) {
    if (isSecretFilename(stagedFile)) {
      errors.push({
        code: "secret-file",
        filePath: stagedFile,
        message: `Potential secret or .env file detected in changes: "${stagedFile}".`,
      });
    }
  }

  return finalizeGateResult(
    "pre-ship",
    errors,
    warnings,
    options.strict ?? false,
  );
}

/**
 * Formats a `GateResult` as ultra-compact plain text (1 line on clean pass).
 */
export function formatGateResultCompact(result: GateResult): string {
  if (result.passed && result.warnings.length === 0) {
    return `PASS [${result.gate}]`;
  }

  const lines: string[] = [];
  if (result.passed) {
    lines.push(`PASS [${result.gate}] (${result.warnings.length} warning(s))`);
  } else {
    lines.push(`FAIL [${result.gate}] (${result.errors.length} error(s))`);
  }

  for (const err of result.errors) {
    lines.push(`  ✗ [${err.code}] ${err.message}`);
  }
  for (const warn of result.warnings) {
    lines.push(`  ! [${warn.code}] ${warn.message}`);
  }

  return lines.join("\n");
}
