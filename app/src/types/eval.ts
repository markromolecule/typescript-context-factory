export type EvalAssertionType =
  | "workflow"
  | "artifact"
  | "token-budget"
  | "git-branch"
  | "guardrail";

export interface EvalAssertion {
  id: string;
  type: EvalAssertionType;
  description: string;
}

export interface EvalScenario {
  id: string;
  name: string;
  prompt: string;
  preconditions?: string[];
  expectedFiles?: string[];
  forbiddenFiles?: string[];
  lineBudgets?: Record<string, number>;
  assertions: EvalAssertion[];
}

export interface EvalSuite {
  $schema?: string;
  id: string;
  title: string;
  description: string;
  targetSkills: string[];
  targetAgents?: string[];
  targetRules?: string[];
  staticChecks?: string[];
  scenarios: EvalScenario[];
  tags?: string[];
}
