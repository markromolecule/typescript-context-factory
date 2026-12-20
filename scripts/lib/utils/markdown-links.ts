import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import { toPosix } from "./fs.ts";

/**
 * Matches inline Markdown links `[label](target)` with an optional `"title"`.
 */
const MARKDOWN_LINK_PATTERN = /\]\(([^)\s]+)((?:\s+"[^"]*")?)\)/g;

/**
 * Matches fenced Markdown code blocks (` ``` ... ``` `) at line boundaries.
 */
const FENCED_CODE_BLOCK_PATTERN = /^```[\s\S]*?^```/gm;

const COMPATIBILITY_ROOTS = [
  FACTORY_LAYOUT.roots.templates,
  FACTORY_LAYOUT.roots.rules,
  FACTORY_LAYOUT.roots.skills,
  FACTORY_LAYOUT.roots.principles,
  FACTORY_LAYOUT.roots.agents,
].join("|");

/** Matches canonical factory asset paths inside a `compatibility:` line. */
const COMPATIBILITY_PATH_PATTERN = new RegExp(
  `(?<![A-Za-z0-9._/-])(?:${COMPATIBILITY_ROOTS})/[A-Za-z0-9._/-]+`,
  "g",
);

/**
 * Returns true when a Markdown link target is external or a same-file anchor
 * rather than a relative filesystem path.
 */
function isExternalOrAnchorLink(target: string): boolean {
  return (
    target.startsWith("http://") ||
    target.startsWith("https://") ||
    target.startsWith("mailto:") ||
    target.startsWith("#")
  );
}

/**
 * Strips fenced Markdown code blocks (``` ... ```) so example links inside
 * documentation snippets are not mistaken for real filesystem references.
 */
export function stripFencedCodeBlocks(markdown: string): string {
  return markdown.replace(FENCED_CODE_BLOCK_PATTERN, "");
}

/**
 * Extracts all unique relative filesystem link targets from a Markdown document,
 * ignoring external URLs, anchors, and links inside fenced code blocks.
 */
export function extractRelativeMarkdownLinks(markdown: string): string[] {
  const withoutCode = stripFencedCodeBlocks(markdown);
  const targets = new Set<string>();

  for (const match of withoutCode.matchAll(MARKDOWN_LINK_PATTERN)) {
    const rawTarget = match[1];
    if (rawTarget === undefined || isExternalOrAnchorLink(rawTarget)) {
      continue;
    }
    // Strip any `#section` fragment so only the file path is checked on disk.
    const cleanTarget = rawTarget.split("#")[0];
    if (cleanTarget !== undefined && cleanTarget.length > 0) {
      targets.add(cleanTarget);
    }
  }

  return [...targets];
}

export interface PortableLinkRewriteOptions {
  /** Absolute path of the source Markdown file inside the factory repo. */
  readonly sourceFilePath: string;
  /** Absolute path of the typescript-context-factory repository root. */
  readonly factoryRoot: string;
  /** Map of canonical skill source directories to their installed flat skill names. */
  readonly skillNameBySourceDir: ReadonlyMap<string, string>;
  /** Absolute destination path where the exported Markdown file will be written. */
  readonly destFilePath: string;
  /** Root directory containing all installed flat skill folders. */
  readonly destSkillsRoot: string;
  /**
   * Host working directory when running project-scoped sync (used to compute
   * portable `compatibility:` prefixes such as `.context-factory/templates/...`).
   */
  readonly hostRoot?: string;
  /**
   * When true, links to shared factory assets (`rules/`, `principles/`,
   * `templates/`, `agents/`) rewrite to portable relative paths instead of
   * machine-specific absolute paths.
   */
  readonly preferRelativeFactoryLinks?: boolean;
}

/**
 * Matches `<factory>/` path placeholders inside skill command invocations so
 * synced skills embed the resolved submodule or absolute factory root path.
 */
const FACTORY_PLACEHOLDER_PATTERN = /<factory>\//g;

/**
 * Computes the portable prefix for factory-rooted paths (`<factory>/...` and
 * `compatibility:` entries):
 * - `""` when syncing inside the factory repository itself,
 * - `"<rel>/"` (e.g. `.context-factory/`) for project-scoped submodule installs,
 * - `"<absFactoryRoot>/"` for global or out-of-tree installs.
 */
function resolveFactoryPathPrefix(options: PortableLinkRewriteOptions): string {
  if (
    options.preferRelativeFactoryLinks === true &&
    options.hostRoot !== undefined
  ) {
    const rel = toPosix(path.relative(options.hostRoot, options.factoryRoot));
    return rel.length === 0 ? "" : `${rel}/`;
  }
  const normalizedRoot = toPosix(options.factoryRoot).replace(/\/+$/, "");
  return `${normalizedRoot}/`;
}

/**
 * Rewrites factory-rooted paths inside a leading YAML frontmatter
 * `compatibility:` line so synced host copies point cleanly to the submodule
 * (or absolute `factoryRoot` on global installs).
 */
function rewriteFrontmatterCompatibility(
  markdown: string,
  options: PortableLinkRewriteOptions,
): string {
  const normalized = markdown.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return markdown;
  }

  const closingIndex = normalized.indexOf("\n---\n", 4);
  if (closingIndex === -1) {
    return markdown;
  }

  const header = normalized.slice(0, closingIndex + 5);
  const body = normalized.slice(closingIndex + 5);
  const hostRoot = options.hostRoot;
  const factoryPrefix = resolveFactoryPathPrefix(options);

  const updatedHeader = header.replace(
    /^(compatibility:\s*)(.+)$/gm,
    (_line, prefix: string, value: string) => {
      const rewrittenValue = value.replace(
        COMPATIBILITY_PATH_PATTERN,
        (rawAssetPath: string) => {
          const clean = rawAssetPath.replace(/[.,;:]+$/, "");
          const trailingPunct = rawAssetPath.slice(clean.length);
          const resolvedAsset = path.resolve(options.factoryRoot, clean);

          // If a compatibility path points to a skill file, resolve to the synced skill path.
          for (const [
            skillSourceDir,
            skillName,
          ] of options.skillNameBySourceDir) {
            if (
              resolvedAsset === skillSourceDir ||
              resolvedAsset.startsWith(skillSourceDir + path.sep)
            ) {
              const innerRel = path.relative(skillSourceDir, resolvedAsset);
              const syncedTarget = path.join(
                options.destSkillsRoot,
                skillName,
                innerRel,
              );
              if (
                options.preferRelativeFactoryLinks === true &&
                hostRoot !== undefined
              ) {
                return `${toPosix(path.relative(hostRoot, syncedTarget))}${trailingPunct}`;
              }
              return `${toPosix(syncedTarget)}${trailingPunct}`;
            }
          }

          return `${factoryPrefix}${clean}${trailingPunct}`;
        },
      );
      return `${prefix}${rewrittenValue}`;
    },
  );

  return `${updatedHeader}${body}`;
}

/**
 * Rewrites Markdown links and `<factory>/` command placeholders in a non-code
 * prose segment.
 */
function rewriteLinksInSegment(
  segment: string,
  options: PortableLinkRewriteOptions,
  sourceDir: string,
  destDir: string,
): string {
  const factoryPrefix = resolveFactoryPathPrefix(options);
  const withFactoryPaths = segment.replace(
    FACTORY_PLACEHOLDER_PATTERN,
    factoryPrefix,
  );

  return withFactoryPaths.replace(
    MARKDOWN_LINK_PATTERN,
    (fullMatch, rawTarget: string, titlePart: string) => {
      if (isExternalOrAnchorLink(rawTarget)) {
        return fullMatch;
      }

      const [cleanTarget, fragment] = rawTarget.split("#");
      if (cleanTarget === undefined || cleanTarget.length === 0) {
        return fullMatch;
      }

      const resolvedSource = path.resolve(sourceDir, cleanTarget);
      const suffix = fragment !== undefined ? `#${fragment}` : "";

      // Rewrite links targeting any skill (same skill or sibling skill) to its synced copy.
      for (const [skillSourceDir, skillName] of options.skillNameBySourceDir) {
        if (
          resolvedSource === skillSourceDir ||
          resolvedSource.startsWith(skillSourceDir + path.sep)
        ) {
          const innerRel = path.relative(skillSourceDir, resolvedSource);
          const installedTarget = path.join(
            options.destSkillsRoot,
            skillName,
            innerRel,
          );
          const relFromDest = toPosix(path.relative(destDir, installedTarget));
          return `](${relFromDest}${suffix}${titlePart})`;
        }
      }

      // Rewrite other factory assets (rules, principles, templates, agents).
      if (resolvedSource.startsWith(options.factoryRoot + path.sep)) {
        const targetHref =
          options.preferRelativeFactoryLinks === true
            ? toPosix(path.relative(destDir, resolvedSource))
            : toPosix(resolvedSource);
        return `](${targetHref}${suffix}${titlePart})`;
      }

      return fullMatch;
    },
  );
}

/**
 * Rewrites relative Markdown links (outside fenced code blocks), `<factory>/`
 * script placeholders, and frontmatter `compatibility` paths inside exported
 * skill files so they stay valid across project-scoped submodule installs
 * (portable relative paths) and global installs:
 * - Links to sibling skills rewrite to their installed relative path (`../<skill>/...`).
 * - Links to shared factory assets (`rules/`, `principles/`, `templates/`, `agents/`)
 *   and `<factory>/` command prefixes rewrite to relative paths when
 *   `preferRelativeFactoryLinks` is true, or anchor to absolute `factoryRoot`
 *   on global/out-of-tree installs.
 */
export function rewritePortableMarkdownLinks(
  markdown: string,
  options: PortableLinkRewriteOptions,
): string {
  const sourceDir = path.dirname(options.sourceFilePath);
  const destDir = path.dirname(options.destFilePath);
  const withCompatibility = rewriteFrontmatterCompatibility(markdown, options);

  // Split around fenced code blocks so documentation examples stay untouched.
  let result = "";
  let lastIndex = 0;

  for (const match of withCompatibility.matchAll(FENCED_CODE_BLOCK_PATTERN)) {
    const matchIndex = match.index ?? 0;
    const proseBefore = withCompatibility.slice(lastIndex, matchIndex);
    result += rewriteLinksInSegment(proseBefore, options, sourceDir, destDir);
    result += match[0];
    lastIndex = matchIndex + match[0].length;
  }

  if (lastIndex < withCompatibility.length) {
    const trailingProse = withCompatibility.slice(lastIndex);
    result += rewriteLinksInSegment(trailingProse, options, sourceDir, destDir);
  }

  return result;
}
