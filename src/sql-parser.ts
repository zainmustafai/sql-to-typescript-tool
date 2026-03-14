import { parse } from "pgsql-ast-parser";
import type { Statement, CreateTableStatement } from "pgsql-ast-parser";
import { resolveType } from "./type-map";
import type { ParsedTable, ParsedColumn } from "./types";

// ---------------------------------------------------------------------------
// SQL pre-processing
//
// pgsql-ast-parser doesn't handle every Postgres extension.  We normalise the
// raw DDL in-memory so the parser can cope with common real-world schemas.
// ---------------------------------------------------------------------------

const SQL_REPLACEMENTS: ReadonlyArray<[RegExp, string]> = [
  [/USER-DEFINED/g, "text"],
  [/\bARRAY\b/g, "text[]"],
];

const RESERVED_BARE_WORDS: ReadonlyArray<[RegExp, string]> = [
  [/\border\b/g, '"order"'],
  [/\buser\b/g, '"user"'],
];

export function preProcessSQL(raw: string): string {
  let sql = raw;
  for (const [pattern, replacement] of SQL_REPLACEMENTS) {
    sql = sql.replace(pattern, replacement);
  }
  for (const [pattern, replacement] of RESERVED_BARE_WORDS) {
    sql = sql.replace(pattern, replacement);
  }
  return sql;
}

// ---------------------------------------------------------------------------
// Statement splitter
//
// Correctly handles dollar-quoted strings ($$…$$, $tag$…$tag$),
// single/double-quoted strings, and nested parentheses so we only split on
// top-level semicolons.
// ---------------------------------------------------------------------------

export function splitStatements(sql: string): string[] {
  const results: string[] = [];
  let current = "";
  let inString: string | null = null;
  let inDollarQuote = false;
  let dollarTag = "";
  let parenDepth = 0;
  let i = 0;

  while (i < sql.length) {
    const ch = sql[i];

    // --- Dollar-quote boundaries ---
    if (ch === "$" && !inString) {
      const endIdx = sql.indexOf("$", i + 1);
      if (endIdx !== -1) {
        const tag = sql.substring(i + 1, endIdx);

        if (inDollarQuote && tag === dollarTag) {
          // Close current dollar-quote
          current += sql.substring(i, endIdx + 1);
          i = endIdx + 1;
          inDollarQuote = false;
          dollarTag = "";
          continue;
        }

        if (!inDollarQuote) {
          // Open a new dollar-quote
          current += sql.substring(i, endIdx + 1);
          i = endIdx + 1;
          inDollarQuote = true;
          dollarTag = tag;
          continue;
        }
      }
    }

    if (inDollarQuote) {
      current += ch;
      i++;
      continue;
    }

    // --- Regular string literals ---
    if (ch === "'" || ch === '"') {
      if (inString === null) {
        inString = ch;
      } else if (inString === ch && sql[i - 1] !== "\\") {
        inString = null;
      }
    }

    // --- Parenthesis depth (outside strings) ---
    if (!inString) {
      if (ch === "(") parenDepth++;
      if (ch === ")") parenDepth--;
    }

    // --- Top-level semicolon → emit statement ---
    if (!inString && parenDepth === 0 && ch === ";") {
      const trimmed = current.trim();
      if (trimmed.length > 0) results.push(trimmed);
      current = "";
      i++;
      continue;
    }

    current += ch;
    i++;
  }

  const trimmed = current.trim();
  if (trimmed.length > 0) results.push(trimmed);

  return results;
}

// ---------------------------------------------------------------------------
// AST extraction — parse each statement independently so one bad statement
// doesn't abort the whole file.
// ---------------------------------------------------------------------------

export function parseStatements(sql: string): Statement[] {
  const processed = preProcessSQL(sql);
  const rawStatements = splitStatements(processed);
  const ast: Statement[] = [];

  for (const raw of rawStatements) {
    try {
      ast.push(...parse(raw));
    } catch {
      // Silently skip unparseable statements (e.g. extensions, grants)
    }
  }

  return ast;
}

// ---------------------------------------------------------------------------
// Higher-level extraction — pull ParsedTable[] from raw SQL, which is the
// only data structure generators need.
// ---------------------------------------------------------------------------

export function extractTables(sql: string): ParsedTable[] {
  const statements = parseStatements(sql);
  const tables: ParsedTable[] = [];

  for (const stmt of statements) {
    if (stmt.type !== "create table") continue;

    const table = stmt as CreateTableStatement;
    const columns: ParsedColumn[] = [];

    for (const col of table.columns ?? []) {
      if (!("name" in col && "dataType" in col)) continue;

      const notNull = col.constraints?.some(
        (c: { type: string }) => c.type === "not null",
      );

      columns.push({
        name: col.name.name,
        tsType: resolveType(col.dataType),
        nullable: !notNull,
      });
    }

    tables.push({ name: table.name.name, columns });
  }

  return tables;
}
