/**
 * Safely reads a string property from an unvalidated `unknown` record without
 * casting, returning `undefined` when the key is absent or non-string.
 */
export function getStringField(data: unknown, key: string): string | undefined {
  if (typeof data !== "object" || data === null) {
    return undefined;
  }
  const entry = Object.entries(data).find(([entryKey]) => entryKey === key);
  return entry !== undefined && typeof entry[1] === "string"
    ? entry[1]
    : undefined;
}

/**
 * Safely extracts an array of strings from a named property on an `unknown`
 * record, filtering out non-string items and returning `[]` if missing.
 */
export function getStringListField(data: unknown, key: string): string[] {
  if (typeof data !== "object" || data === null) {
    return [];
  }
  const entry = Object.entries(data).find(([entryKey]) => entryKey === key);
  if (entry === undefined || !Array.isArray(entry[1])) {
    return [];
  }
  return entry[1].filter((item): item is string => typeof item === "string");
}

/**
 * Safely reads a boolean property from an unvalidated `unknown` record without
 * casting, returning `undefined` when the key is absent or non-boolean.
 */
export function getBooleanField(
  data: unknown,
  key: string,
): boolean | undefined {
  if (typeof data !== "object" || data === null) {
    return undefined;
  }
  const entry = Object.entries(data).find(([entryKey]) => entryKey === key);
  return entry !== undefined && typeof entry[1] === "boolean"
    ? entry[1]
    : undefined;
}
