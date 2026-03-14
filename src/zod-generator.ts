import type { CodeGenerator, ParsedTable, ParsedColumn } from "./types";
// Map TS primitive names → Zod builder calls
const ZOD_BUILDERS: Readonly<Record<string, string>> = {
  number: "z.number()",
  string: "z.string()",
  boolean: "z.boolean()",
  Date: "z.date()",
  Uint8Array: "z.instanceof(Uint8Array)",
};

function toZodType(tsType: string): string {
  // Handle array types: "string[]" → "z.array(z.string())"
  if (tsType.endsWith("[]")) {
    const inner = toZodType(tsType.slice(0, -2));
    return `z.array(${inner})`;
  }
  return ZOD_BUILDERS[tsType] ?? "z.any()";
}

export class ZodGenerator implements CodeGenerator {
  generate(tables: ParsedTable[]): string {
    const blocks: string[] = ['import { z } from "zod";'];

    for (const table of tables) {
      const props = table.columns.map((col: ParsedColumn) => {
        let zodType = toZodType(col.tsType);
        if (col.nullable) zodType += ".nullable()";
        return `  ${col.name}: ${zodType},`;
      });

      blocks.push(
        [
          `export const ${table.name}Schema = z.object({`,
          ...props,
          "});",
        ].join("\n"),
      );
    }

    return blocks.join("\n\n") + "\n";
  }
}
