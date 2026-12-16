import { parse as parseYaml } from "yaml";

export interface ParsedFrontmatter {
  hasFrontmatter: boolean;
  data: unknown;
  body: string;
}

/**
 * Extracts and parses YAML frontmatter delimited by `---` from a Markdown file.
 */
export function parseMarkdownFrontmatter(markdown: string): ParsedFrontmatter {
  const normalized = markdown.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return {
      hasFrontmatter: false,
      data: undefined,
      body: normalized,
    };
  }

  const closingIndex = normalized.indexOf("\n---\n", 4);
  const closingAtEnd = normalized.endsWith("\n---")
    ? normalized.length - 4
    : -1;
  const endIndex = closingIndex !== -1 ? closingIndex : closingAtEnd;

  if (endIndex === -1) {
    throw new Error(
      "Unterminated YAML frontmatter block (missing closing ---).",
    );
  }

  const rawYaml = normalized.slice(4, endIndex);
  const body =
    closingIndex !== -1 ? normalized.slice(closingIndex + 5).trimStart() : "";
  const data: unknown = parseYaml(rawYaml);

  return {
    hasFrontmatter: true,
    data,
    body,
  };
}
