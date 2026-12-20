import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import { toPosix } from "./fs.ts";
import {
  FENCED_CODE_BLOCK_PATTERN,
  isExternalOrAnchorLink,
  MARKDOWN_LINK_PATTERN,
} from "./markdown-links.ts";

const COMPATIBILITY_ROOTS = [
  FACTORY_LAYOUT.roots.templates,
  FACTORY_LAYOUT.roots.rules,
  FACTORY_LAYOUT.roots.skills,
  FACTORY_LAYOUT.roots.principles,
  FACTORY_LAYOUT.roots.agents,
].join("|");

const COMPATIBILITY_PATH_PATTERN = new RegExp(
  `(?<![A-Za-z0-9._/-])(?:${COMPATIBILITY_ROOTS})/[A-Za-z0-9._/-]+`,
  "g",
);

const FACTORY_PLACEHOLDER_PATTERN = /<factory>\//g;

export interface PortableLinkRewriteOptions {
  readonly sourceFilePath: string;
  readonly factoryRoot: string;
  readonly skillNameBySourceDir: ReadonlyMap<string, string>;
  readonly destFilePath: string;
  readonly destSkillsRoot: string;
  readonly hostRoot?: string;
  readonly preferRelativeFactoryLinks?: boolean;
}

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

function resolveSyncedSkillTarget(
  resolvedPath: string,
  options: PortableLinkRewriteOptions,
): string | undefined {
  for (const [skillSourceDir, skillName] of options.skillNameBySourceDir) {
    if (
      resolvedPath === skillSourceDir ||
      resolvedPath.startsWith(skillSourceDir + path.sep)
    ) {
      const innerRel = path.relative(skillSourceDir, resolvedPath);
      return path.join(options.destSkillsRoot, skillName, innerRel);
    }
  }
  return undefined;
}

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
          const syncedTarget = resolveSyncedSkillTarget(resolvedAsset, options);

          if (syncedTarget !== undefined) {
            if (
              options.preferRelativeFactoryLinks === true &&
              hostRoot !== undefined
            ) {
              return `${toPosix(path.relative(hostRoot, syncedTarget))}${trailingPunct}`;
            }
            return `${toPosix(syncedTarget)}${trailingPunct}`;
          }

          return `${factoryPrefix}${clean}${trailingPunct}`;
        },
      );
      return `${prefix}${rewrittenValue}`;
    },
  );

  return `${updatedHeader}${body}`;
}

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
      const installedTarget = resolveSyncedSkillTarget(resolvedSource, options);

      if (installedTarget !== undefined) {
        const relFromDest = toPosix(path.relative(destDir, installedTarget));
        return `](${relFromDest}${suffix}${titlePart})`;
      }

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
 * skill files so they stay valid across project-scoped submodule and global installs.
 */
export function rewritePortableMarkdownLinks(
  markdown: string,
  options: PortableLinkRewriteOptions,
): string {
  const sourceDir = path.dirname(options.sourceFilePath);
  const destDir = path.dirname(options.destFilePath);
  const withCompatibility = rewriteFrontmatterCompatibility(markdown, options);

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
