import { access, readdir } from "node:fs/promises";
import path from "node:path";

/**
 * Checks whether a file or directory exists and is accessible on disk.
 */
export async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Normalizes OS-specific path separators to POSIX forward slashes (`/`).
 */
export function toPosix(filePath: string): string {
  return filePath.split(path.sep).join("/");
}

/**
 * Returns a deterministic POSIX-formatted path relative to `rootDir`.
 */
export function toPosixRelative(rootDir: string, fullPath: string): string {
  return toPosix(path.relative(rootDir, fullPath));
}

/**
 * Recursively collects files under `dirPath` matching `predicate`, skipping
 * directories listed in `skipDirs`, and returns them sorted lexicographically.
 */
export async function walkFiles(
  dirPath: string,
  predicate: (entryName: string, fullPath: string) => boolean,
  skipDirs: ReadonlySet<string> = new Set(["node_modules", ".git", "dist"]),
): Promise<string[]> {
  if (!(await pathExists(dirPath))) {
    return [];
  }

  const entries = await readdir(dirPath, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) {
        results.push(...(await walkFiles(fullPath, predicate, skipDirs)));
      }
    } else if (entry.isFile() && predicate(entry.name, fullPath)) {
      results.push(fullPath);
    }
  }

  return results.sort();
}

/**
 * Converts arbitrary display text into a URL- and filename-safe lowercase kebab slug.
 */
export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Returns today's date in `YYYY-MM-DD` (ISO-8601) format.
 */
export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}
