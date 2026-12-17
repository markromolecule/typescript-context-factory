import { readFile } from "node:fs/promises";
import path from "node:path";

import { parseMarkdownFrontmatter } from "../parsers/frontmatter.js";
import { toPosixRelative, walkFiles } from "../utils/fs.js";
import { getStringField } from "../utils/records.js";
import {
  listAgentSpecFiles,
  listEvalJsonFiles,
  listFlatMarkdownFiles,
  listSkillFiles,
} from "./document-discovery.js";

export type AssetKind =
  "skills" | "rules" | "principles" | "agents" | "templates" | "evals";

export const VALID_ASSET_KINDS: readonly AssetKind[] = [
  "skills",
  "rules",
  "principles",
  "agents",
  "templates",
  "evals",
];

export interface AssetEntry {
  readonly kind: AssetKind;
  readonly name: string;
  readonly path: string;
  readonly description?: string;
}

/**
 * Extracts a human-readable summary from Markdown frontmatter (`description`
 * preferred, falling back to `title`).
 */
async function readAssetDescription(
  fullPath: string,
): Promise<string | undefined> {
  if (!fullPath.endsWith(".md")) {
    return undefined;
  }
  const raw = await readFile(fullPath, "utf8");
  const parsed = parseMarkdownFrontmatter(raw);
  if (!parsed.hasFrontmatter) {
    return undefined;
  }
  return (
    getStringField(parsed.data, "description") ??
    getStringField(parsed.data, "title")
  );
}

/**
 * Resolves the underlying file list for a given catalog `AssetKind`.
 */
async function listFilesForAssetKind(
  factoryRoot: string,
  kind: AssetKind,
): Promise<string[]> {
  switch (kind) {
    case "skills":
      return listSkillFiles(path.join(factoryRoot, ".skills"));
    case "rules":
      return walkFiles(
        path.join(factoryRoot, ".rules"),
        (name) => name.endsWith(".md") && name !== "README.md",
      );
    case "principles":
      return listFlatMarkdownFiles(path.join(factoryRoot, ".principles"));
    case "agents":
      return listAgentSpecFiles(path.join(factoryRoot, ".agents"));
    case "templates":
      return walkFiles(
        path.join(factoryRoot, ".templates"),
        (name) => name.endsWith(".md") && name !== "README.md",
      );
    case "evals":
      return listEvalJsonFiles(path.join(factoryRoot, ".evals"));
  }
}

/**
 * Collects metadata entries for every factory asset of the requested `kind`.
 */
export async function collectAssets(
  factoryRoot: string,
  kind: AssetKind,
): Promise<AssetEntry[]> {
  const files = await listFilesForAssetKind(factoryRoot, kind);
  const entries: AssetEntry[] = [];

  for (const fullPath of files) {
    const relPath = toPosixRelative(factoryRoot, fullPath);
    // Skills and agents derive their canonical name from their parent folder.
    const name =
      kind === "skills" || kind === "agents"
        ? path.basename(path.dirname(fullPath))
        : path.basename(fullPath, path.extname(fullPath));
    const description = await readAssetDescription(fullPath);

    entries.push(
      description !== undefined
        ? { kind, name, path: relPath, description }
        : { kind, name, path: relPath },
    );
  }

  return entries;
}
