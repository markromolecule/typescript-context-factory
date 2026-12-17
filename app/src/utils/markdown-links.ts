import path from "node:path";

import { toPosix } from "./fs.js";

/**
 * Matches inline Markdown links `[label](target)` with an optional `"title"`.
 */
const MARKDOWN_LINK_PATTERN = /\]\(([^)\s]+)((?:\s+"[^"]*")?)\)/g;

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
  return markdown.replace(/^```[\s\S]*?^```/gm, "");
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
}

/**
 * Rewrites relative Markdown links inside exported skill files so they stay
 * valid when installed globally (`~/.claude/skills/`, `~/.agents/skills/`, etc.)
 * or inside a different repository:
 * - Links to sibling skills rewrite to their installed relative path (`../<skill>/...`).
 * - Links to shared factory assets (`.rules/`, `.principles/`, `.templates/`, `.agents/`)
 *   anchor to the absolute factory root path.
 */
export function rewritePortableMarkdownLinks(
  markdown: string,
  options: PortableLinkRewriteOptions,
): string {
  const sourceDir = path.dirname(options.sourceFilePath);
  const destDir = path.dirname(options.destFilePath);

  return markdown.replace(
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

      // Rewrite links targeting any skill (same skill or sibling skill) to its installed copy.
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

      // Anchor other factory assets (rules, principles, templates, agents) to factoryRoot.
      if (resolvedSource.startsWith(options.factoryRoot + path.sep)) {
        return `](${toPosix(resolvedSource)}${suffix}${titlePart})`;
      }

      return fullMatch;
    },
  );
}
