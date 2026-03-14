import type { CodeGenerator, ParsedTable, ParsedColumn } from "./types";
import { toPascalCase } from "./utils";

export class InterfaceGenerator implements CodeGenerator {
  generate(tables: ParsedTable[]): string {
    const blocks: string[] = [];

    for (const table of tables) {
      const props = table.columns.map((col: ParsedColumn) => {
        const type = col.nullable ? `${col.tsType} | null` : col.tsType;
        return `  ${col.name}: ${type};`;
      });

      blocks.push(
        [`export interface ${toPascalCase(table.name)} {`, ...props, "}"].join(
          "\n",
        ),
      );
    }

    return blocks.join("\n\n") + "\n";
  }
}
