export const GENERATED_INDEX_START = "<!-- factory-index:start -->";
export const GENERATED_INDEX_END = "<!-- factory-index:end -->";

/** Replaces exactly one marked generated section without changing its neighbors. */
export function replaceGeneratedIndexBlock(
  markdown: string,
  generatedContent: string,
): string {
  const startIndex = markdown.indexOf(GENERATED_INDEX_START);
  const endIndex = markdown.indexOf(GENERATED_INDEX_END);
  if (
    startIndex === -1 ||
    endIndex === -1 ||
    startIndex >= endIndex ||
    markdown.indexOf(GENERATED_INDEX_START, startIndex + 1) !== -1 ||
    markdown.indexOf(GENERATED_INDEX_END, endIndex + 1) !== -1
  ) {
    throw new Error(
      `Expected exactly one ordered ${GENERATED_INDEX_START} / ${GENERATED_INDEX_END} marker pair.`,
    );
  }

  const contentStart = startIndex + GENERATED_INDEX_START.length;
  const normalizedContent = generatedContent.trim();
  const replacement =
    normalizedContent.length > 0 ? `\n\n${normalizedContent}\n\n` : "\n\n";
  return `${markdown.slice(0, contentStart)}${replacement}${markdown.slice(endIndex)}`;
}
