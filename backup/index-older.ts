#!/usr/bin/env bun

import { parse } from 'pgsql-ast-parser';
import type { Statement, CreateTableStatement } from 'pgsql-ast-parser';
import { readFileSync } from 'fs';

// ----------------------------------------------------------------------
// PostgreSQL to TypeScript type mapping (same as before)
// ----------------------------------------------------------------------
const typeMap: Record<string, string> = {
    // ... (same as in your original script)
    'int2': 'number',
    'int4': 'number',
    'int8': 'number',
    'smallint': 'number',
    'integer': 'number',
    'bigint': 'number',
    'decimal': 'number',
    'numeric': 'number',
    'real': 'number',
    'float4': 'number',
    'float8': 'number',
    'double precision': 'number',
    'serial': 'number',
    'bigserial': 'number',
    'char': 'string',
    'varchar': 'string',
    'text': 'string',
    'citext': 'string',
    'character varying': 'string',
    'character': 'string',
    'bytea': 'Uint8Array',
    'timestamp': 'Date',
    'timestamptz': 'Date',
    'date': 'Date',
    'time': 'string',
    'timetz': 'string',
    'interval': 'string',
    'bool': 'boolean',
    'boolean': 'boolean',
    'json': 'any',
    'jsonb': 'any',
    'uuid': 'string',
    'inet': 'string',
    'cidr': 'string',
    'macaddr': 'string',
    'point': 'string',
    'line': 'string',
    'lseg': 'string',
    'box': 'string',
    'path': 'string',
    'polygon': 'string',
    'circle': 'string',
    'int4range': 'string',
    'int8range': 'string',
    'numrange': 'string',
    'tsrange': 'string',
    'tstzrange': 'string',
    'daterange': 'string',
};

// ----------------------------------------------------------------------
// Type mapping helper (unchanged)
// ----------------------------------------------------------------------
function mapType(expr: any, enums: Map<string, string[]>): string {
    if (!expr) return 'any';
    if (expr.kind === 'array') {
        const inner = mapType(expr.elementType, enums);
        return `${inner}[]`;
    }
    let typeName = expr.name?.toLowerCase();
    if (!typeName) return 'any';
    if (enums.has(typeName)) return typeName;
    if (typeMap[typeName]) return typeMap[typeName];
    if (expr.modifiers?.length) {
        if (typeName === 'varchar' || typeName === 'char' || typeName === 'character varying') {
            return 'string';
        }
        return mapType({ ...expr, modifiers: undefined }, enums);
    }
    return 'any';
}

// ----------------------------------------------------------------------
// Split SQL into individual statements (robust version)
// ----------------------------------------------------------------------
function splitStatements(sql: string): string[] {
    const statements: string[] = [];
    let current = '';
    let inString: string | null = null;
    let inDollarQuote = false;
    let dollarTag = '';
    let parenDepth = 0;
    let i = 0;

    while (i < sql.length) {
        const ch = sql[i];
        const next = sql[i + 1];

        // Handle dollar quotes: $$ or $tag$
        if (!inString && !inDollarQuote && ch === '$' && i + 1 < sql.length) {
            // Look for matching $tag$
            let j = i + 1;
            while (j < sql.length && sql[j] !== '$') j++;
            if (j < sql.length && sql[j] === '$') {
                // Found a complete $tag$ delimiter
                dollarTag = sql.substring(i + 1, j);
                inDollarQuote = true;
                current += sql.substring(i, j + 1);
                i = j + 1;
                continue;
            }
        }

        // End dollar quote
        if (inDollarQuote && ch === '$' && i + 1 < sql.length) {
            let j = i + 1;
            while (j < sql.length && sql[j] !== '$') j++;
            if (j < sql.length && sql[j] === '$') {
                const tag = sql.substring(i + 1, j);
                if (tag === dollarTag) {
                    inDollarQuote = false;
                    dollarTag = '';
                    current += sql.substring(i, j + 1);
                    i = j + 1;
                    continue;
                }
            }
        }

        // Regular string handling
        if (!inDollarQuote && (ch === "'" || ch === '"')) {
            if (inString === null) {
                inString = ch;
            } else if (inString === ch && sql[i - 1] !== '\\') {
                inString = null;
            }
        }

        // Track parentheses (for function bodies, etc.) – but not inside strings
        if (!inString && !inDollarQuote) {
            if (ch === '(') parenDepth++;
            if (ch === ')') parenDepth--;
        }

        // End of statement: semicolon at top level (not in string, not in dollar quote, parenDepth 0)
        if (!inString && !inDollarQuote && parenDepth === 0 && ch === ';') {
            statements.push(current.trim());
            current = '';
            i++;
            continue;
        }

        current += ch;
        i++;
    }

    // Add last statement if any
    if (current.trim()) {
        statements.push(current.trim());
    }

    return statements.filter(s => s.length > 0);
}

// ----------------------------------------------------------------------
// Generate TypeScript code from SQL AST
// ----------------------------------------------------------------------
function generateTypeScript(statements: Statement[]): string {
    const output: string[] = [];

    // First pass: collect enums
    const enums = new Map<string, string[]>();
    for (const stmt of statements) {
        // Enum handling: pgsql-ast-parser does not export CreateTypeStatement, so skip this logic
    }

    // Output enum unions
    // Enum output skipped due to parser limitations

    // Second pass: tables
    for (const stmt of statements) {
        if (stmt.type === 'create table') {
            const table = stmt as CreateTableStatement;
            const tableName = table.name.name;
            const columns = table.columns || [];

            const properties: string[] = [];
            for (const col of columns) {
                if ('name' in col && 'dataType' in col) {
                    const colName = col.name.name;
                    let tsType = mapType(col.dataType, enums);
                    const notNull = col.constraints?.some((c: { type: string }) => c.type === 'not null');
                    const isNullable = !notNull;
                    properties.push(`  ${colName}: ${tsType}${isNullable ? ' | null' : ''};`);
                }
            }

            output.push(`export interface ${capitalize(tableName)} {`);
            output.push(...properties);
            output.push('}');
            output.push('');
        }
    }

    return output.join('\n');
}

function capitalize(s: string): string {
    return s.charAt(0).toUpperCase() + s.slice(1);
}

// ----------------------------------------------------------------------
// Generate TypeScript types from SQL AST
// ----------------------------------------------------------------------
function generateTypeTypes(statements: Statement[]): string {
    const output: string[] = [];
    for (const stmt of statements) {
        if (stmt.type === 'create table') {
            const table = stmt as CreateTableStatement;
            const tableName = table.name.name;
            const columns = table.columns || [];
            const props: string[] = [];
            for (const col of columns) {
                if ('name' in col && 'dataType' in col) {
                    const colName = col.name.name;
                    let tsType = mapType(col.dataType, new Map());
                    const notNull = col.constraints?.some((c: { type: string }) => c.type === 'not null');
                    const isNullable = !notNull;
                    props.push(`  ${colName}: ${tsType}${isNullable ? ' | null' : ''}`);
                }
            }
            output.push(`export type ${capitalize(tableName)} = {`);
            output.push(...props);
            output.push('};');
            output.push('');
        }
    }
    return output.join('\n');
}

// ----------------------------------------------------------------------
// Generate Zod schemas from SQL AST
// ----------------------------------------------------------------------
function generateZodSchemas(statements: Statement[]): string {
    const output: string[] = ['import { z } from "zod";\n'];
    for (const stmt of statements) {
        if (stmt.type === 'create table') {
            const table = stmt as CreateTableStatement;
            const tableName = table.name.name;
            const columns = table.columns || [];
            const props: string[] = [];
            for (const col of columns) {
                if ('name' in col && 'dataType' in col) {
                    const colName = col.name.name;
                    let tsType = mapType(col.dataType, new Map());
                    const notNull = col.constraints?.some((c: { type: string }) => c.type === 'not null');
                    let zodType = tsType === 'number' ? 'z.number()' : tsType === 'string' ? 'z.string()' : tsType === 'boolean' ? 'z.boolean()' : tsType === 'Date' ? 'z.date()' : 'z.any()';
                    if (!notNull) zodType += '.nullable()';
                    props.push(`    ${colName}: ${zodType}`);
                }
            }
            output.push(`export const ${tableName}Schema = z.object({`);
            output.push(props.join(',\n'));
            output.push('});\n');
        }
    }
    return output.join('\n');
}

// ----------------------------------------------------------------------
// CLI entry point
// ----------------------------------------------------------------------
async function main() {
    // CLI options
    const argv = Bun.argv.slice(2);
    let filePath = '';
    let format: 'interfaces' | 'types' | 'zod' = 'interfaces';
    let showHelp = false;

    for (const arg of argv) {
        if (arg === '--help' || arg === '-h') showHelp = true;
        else if (arg.startsWith('--format=')) {
            const val = arg.split('=')[1];
            if (val === 'interfaces' || val === 'types' || val === 'zod') format = val;
        } else if (!arg.startsWith('--')) {
            filePath = arg;
        }
    }

    if (showHelp) {
        console.log(`Usage: bun index.ts [schema.sql] [--format=interfaces|types|zod]\n\nOptions:\n  --format=interfaces   Output TypeScript interfaces (default)\n  --format=types        Output TypeScript types\n  --format=zod          Output Zod schemas\n  --help                Show this help message`);
        return;
    }

    let sql = '';
    if (filePath) {
        try {
            sql = readFileSync(filePath, 'utf-8');
        } catch (e) {
            sql = '';
        }
    } else {
        try {
            sql = await Bun.stdin.text();
        } catch (e) {
            sql = '';
        }
    }

    // In-memory SQL pre-filter for parser compatibility
    function preFilterSQL(raw: string): string {
        return raw
            // Replace USER-DEFINED with text
            .replace(/USER-DEFINED/g, 'text')
            // Replace ARRAY with text[]
            .replace(/\bARRAY\b/g, 'text[]')
            // Quote reserved keywords (order, user)
            .replace(/\border\b/g, '"order"')
            .replace(/\buser\b/g, '"user"');
    }

    sql = preFilterSQL(sql);
    const rawStatements = splitStatements(sql);
    const validStatements: Statement[] = [];
    for (const raw of rawStatements) {
        try {
            const ast = parse(raw);
            validStatements.push(...ast);
        } catch (e) { }
    }

    let output = '';
    if (format === 'interfaces') {
        output = generateTypeScript(validStatements);
    } else if (format === 'types') {
        output = generateTypeTypes(validStatements);
    } else if (format === 'zod') {
        output = generateZodSchemas(validStatements);
    }
    console.log(output);
}

main().catch(e => {
    console.error('Error:', e);
    process.exit(1);
});