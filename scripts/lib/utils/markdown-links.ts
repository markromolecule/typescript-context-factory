/**
 * Matches inline Markdown links `[label](target)` with an optional `"title"`.
 */
export const MARKDOWN_LINK_PATTERN = /\]\(([^)\s]+)((?:\s+"[^"]*")?)\)/g;

/**
 * Matches fenced Markdown code blocks (` ``` ... ``` `) at line boundaries.
 */
export const FENCED_CODE_BLOCK_PATTERN = /^```[\s\S]*?^```/gm;

/**
 * Returns true when a Markdown link target is external or a same-file anchor
 * rather than a relative filesystem path.
 */
export function isExternalOrAnchorLink(target: string): boolean {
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
    const cleanTarget = rawTarget.split("#")[0];
    if (cleanTarget !== undefined && cleanTarget.length > 0) {
      targets.add(cleanTarget);
    }
  }

  return [...targets];
}

export {
  rewritePortableMarkdownLinks,
  type PortableLinkRewriteOptions,
} from "./portable-link-rewriter.ts";
