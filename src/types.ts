import type { Statement, CreateTableStatement } from "pgsql-ast-parser";

// ---------------------------------------------------------------------------
// Output formats
// ---------------------------------------------------------------------------
export const OUTPUT_FORMATS = ["interfaces", "types", "zod"] as const;
export type OutputFormat = (typeof OUTPUT_FORMATS)[number];

export function isOutputFormat(value: string): value is OutputFormat {
  return OUTPUT_FORMATS.includes(value as OutputFormat);
}

// ---------------------------------------------------------------------------
// Parsed column representation (decoupled from pgsql-ast-parser internals)
// ---------------------------------------------------------------------------
export interface ParsedColumn {
  name: string;
  tsType: string;
  nullable: boolean;
}

export interface ParsedTable {
  name: string;
  columns: ParsedColumn[];
}

// ---------------------------------------------------------------------------
// Generator interface — every output format implements this
// ---------------------------------------------------------------------------
export interface CodeGenerator {
  generate(tables: ParsedTable[]): string;
}

// ---------------------------------------------------------------------------
// CLI options
// ---------------------------------------------------------------------------
export interface CliOptions {
  filePath: string;
  format: OutputFormat;
  showHelp: boolean;
}
