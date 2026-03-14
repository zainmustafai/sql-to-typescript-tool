#!/usr/bin/env bun

import { readFileSync } from "fs";
import { parseArgs, printHelp } from "./cli";
import { extractTables } from "./sql-parser";
import { InterfaceGenerator } from "./interface-generator";
import { TypeGenerator } from "./type-generator";
import { ZodGenerator } from "./zod-generator";

async function readInput(filePath: string): Promise<string> {
  if (filePath) {
    return readFileSync(filePath, "utf-8");
  }
  return Bun.stdin.text();
}

async function main(): Promise<void> {
  const opts = parseArgs(Bun.argv.slice(2));

  if (opts.showHelp) {
    printHelp();
    return;
  }

  const sql = await readInput(opts.filePath);

  if (!sql.trim()) {
    console.error("Error: no SQL input provided (pass a file or pipe to stdin)");
    process.exit(1);
  }

  const tables = extractTables(sql);

  if (tables.length === 0) {
    console.error("Warning: no CREATE TABLE statements found in input");
    process.exit(0);
  }

  let generator;
  if (opts.format === "interfaces") {
    generator = new InterfaceGenerator();
  } else if (opts.format === "types") {
    generator = new TypeGenerator();
  } else if (opts.format === "zod") {
    generator = new ZodGenerator();
  } else {
    console.error(`Unknown format: ${opts.format}`);
    process.exit(1);
  }

  const output = generator.generate(tables);
  process.stdout.write(output);
}

main().catch((err: Error) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
