export type GateKind = "pre-plan" | "pre-execute" | "pre-ship";

export interface GateFinding {
  readonly code: string;
  readonly message: string;
  readonly filePath?: string;
}

export interface GateResult {
  readonly gate: GateKind;
  readonly passed: boolean;
  readonly errors: readonly GateFinding[];
  readonly warnings: readonly GateFinding[];
}

export const LINE_BUDGETS = {
  contextMap: 60,
  context: 120,
  adr: 80,
  task: 70,
} as const;

export function countLines(raw: string): number {
  const normalized = raw.replace(/\r\n/g, "\n");
  return normalized.endsWith("\n")
    ? normalized.slice(0, -1).split("\n").length
    : normalized.split("\n").length;
}

export function finalizeGateResult(
  gate: GateKind,
  errors: readonly GateFinding[],
  warnings: readonly GateFinding[],
  strict: boolean,
): GateResult {
  const effectiveErrors = strict ? [...errors, ...warnings] : [...errors];
  const effectiveWarnings = strict ? [] : [...warnings];
  return {
    gate,
    passed: effectiveErrors.length === 0,
    errors: effectiveErrors,
    warnings: effectiveWarnings,
  };
}

/**
 * Formats a `GateResult` as ultra-compact plain text (1 line on clean pass).
 */
export function formatGateResultCompact(result: GateResult): string {
  if (result.passed && result.warnings.length === 0) {
    return `PASS [${result.gate}]`;
  }

  const lines: string[] = [
    result.passed
      ? `PASS [${result.gate}] (${result.warnings.length} warning(s))`
      : `FAIL [${result.gate}] (${result.errors.length} error(s))`,
  ];

  for (const err of result.errors) {
    lines.push(`  ✗ [${err.code}] ${err.message}`);
  }
  for (const warn of result.warnings) {
    lines.push(`  ! [${warn.code}] ${warn.message}`);
  }

  return lines.join("\n");
}
