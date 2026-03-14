import type { CliOptions, OutputFormat } from "./types";
import { isOutputFormat, OUTPUT_FORMATS } from "./types";

const HELP_TEXT = `
pg2ts — Generate TypeScript from PostgreSQL DDL

Usage:
  bun run index.ts [options] [schema.sql]

  Reads from stdin when no file is provided.

Options:
  --format=<fmt>   Output format: ${OUTPUT_FORMATS.join(" | ")} (default: interfaces)
  -h, --help       Show this help message
`.trim();

export function parseArgs(argv: string[]): CliOptions {
  const opts: CliOptions = {
    filePath: "",
    format: "interfaces",
    showHelp: false,
  };

  for (const arg of argv) {
    if (arg === "--help" || arg === "-h") {
      opts.showHelp = true;
      continue;
    }

    if (arg.startsWith("--format=")) {
      const value = arg.split("=")[1] ?? "";
      if (isOutputFormat(value)) {
        opts.format = value;
      } else {
        throw new Error(
          `Unknown format "${value}". Expected one of: ${OUTPUT_FORMATS.join(", ")}`,
        );
      }
      continue;
    }

    if (arg.startsWith("-")) {
      throw new Error(`Unknown flag: ${arg}`);
    }

    opts.filePath = arg;
  }

  return opts;
}

export function printHelp(): void {
  console.log(HELP_TEXT);
}
