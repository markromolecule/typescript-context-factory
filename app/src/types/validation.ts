export type DocumentKind =
  | "principle"
  | "global-rule"
  | "typescript-rule"
  | "agent"
  | "skill"
  | "eval"
  | "index";

export interface SchemaFinding {
  instancePath: string;
  message: string;
}

export interface DocumentValidationResult {
  filePath: string;
  kind: DocumentKind;
  schemaPath: string;
  valid: boolean;
  parseError?: string;
  findings: SchemaFinding[];
}

export interface ValidationSummary {
  schemasLoaded: string[];
  schemaErrors: Array<{ filePath: string; message: string }>;
  documents: DocumentValidationResult[];
}
