import path from "node:path";

import { toPosix } from "../utils/fs.ts";

export const PROTECTED_BRANCHES = new Set(["main", "master"]);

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

/**
 * Validates a commit subject or PR title against `rules/global/git-commit.md`:
 * allowed type, optional lowercase scope, optional `!`, lowercase or acronym
 * start, <= 72 characters, and no trailing period.
 */
export function isConventionalCommitSubject(subject: string): boolean {
  const trimmed = subject.trim();
  if (trimmed.length === 0 || trimmed.length > 72 || trimmed.endsWith(".")) {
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
