/**
 * Normalizes a file path to clean POSIX forward slashes without a leading `./`.
 */
export function normalizeGlobTarget(filePath: string): string {
  return filePath.replace(/\\/g, "/").replace(/^\.\//, "").replace(/^\/+/, "");
}

/**
 * Escapes regex metacharacters in a literal glob substring.
 */
function escapeRegexChar(char: string): string {
  return /[.+^${}()|[\]\\]/.test(char) ? `\\${char}` : char;
}

/**
 * Converts a POSIX glob pattern (`*`, `**`, `?`, `{a,b}`) into a compiled
 * regular expression anchored to the full normalized path.
 */
export function globToRegExp(pattern: string): RegExp {
  const normalized = normalizeGlobTarget(pattern);
  let regex = "^";
  let i = 0;

  while (i < normalized.length) {
    const ch = normalized[i];
    if (ch === undefined) {
      break;
    }

    if (ch === "*") {
      if (normalized[i + 1] === "*") {
        // `**/` matches zero or more directory segments.
        if (normalized[i + 2] === "/") {
          regex += "(?:.*/)?";
          i += 3;
        } else {
          regex += ".*";
          i += 2;
        }
      } else {
        regex += "[^/]*";
        i += 1;
      }
      continue;
    }

    if (ch === "?") {
      regex += "[^/]";
      i += 1;
      continue;
    }

    if (ch === "[") {
      const closeIndex = normalized.indexOf("]", i + 1);
      if (closeIndex !== -1) {
        const inner = normalized.slice(i + 1, closeIndex);
        if (inner.length > 0 && !inner.includes("/")) {
          const negated = inner.startsWith("!") || inner.startsWith("^");
          const body = negated ? inner.slice(1) : inner;
          regex += `[${negated ? "^" : ""}${body.replace(/\\/g, "\\\\")}]`;
          i = closeIndex + 1;
          continue;
        }
      }
    }

    if (ch === "{") {
      const closeIndex = normalized.indexOf("}", i + 1);
      if (closeIndex !== -1) {
        const alternatives = normalized
          .slice(i + 1, closeIndex)
          .split(",")
          .map((alt) =>
            [...alt].map((altChar) => escapeRegexChar(altChar)).join(""),
          );
        regex += `(?:${alternatives.join("|")})`;
        i = closeIndex + 1;
        continue;
      }
    }

    regex += escapeRegexChar(ch);
    i += 1;
  }

  regex += "$";
  return new RegExp(regex);
}

/**
 * Returns true when `filePath` matches `pattern`.
 */
export function matchesGlob(filePath: string, pattern: string): boolean {
  return globToRegExp(pattern).test(normalizeGlobTarget(filePath));
}
