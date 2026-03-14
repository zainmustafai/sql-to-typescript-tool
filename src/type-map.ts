// ---------------------------------------------------------------------------
// PostgreSQL → TypeScript type mapping
//
// Covers built-in scalar types, common aliases, and ranges.
// Extend this map to support additional PG types (e.g. PostGIS).
// ---------------------------------------------------------------------------

const PG_TO_TS: Readonly<Record<string, string>> = {
  // Integers
  int2: "number",
  int4: "number",
  int8: "number",
  smallint: "number",
  integer: "number",
  bigint: "number",
  serial: "number",
  bigserial: "number",

  // Floating-point / numeric
  decimal: "number",
  numeric: "number",
  real: "number",
  float4: "number",
  float8: "number",
  "double precision": "number",

  // Text
  char: "string",
  varchar: "string",
  text: "string",
  citext: "string",
  "character varying": "string",
  character: "string",

  // Binary
  bytea: "Uint8Array",

  // Date / time
  timestamp: "Date",
  timestamptz: "Date",
  date: "Date",
  time: "string",
  timetz: "string",
  interval: "string",

  // Boolean
  bool: "boolean",
  boolean: "boolean",

  // JSON
  json: "any",
  jsonb: "any",

  // Network / identifiers
  uuid: "string",
  inet: "string",
  cidr: "string",
  macaddr: "string",

  // Geometric
  point: "string",
  line: "string",
  lseg: "string",
  box: "string",
  path: "string",
  polygon: "string",
  circle: "string",

  // Ranges
  int4range: "string",
  int8range: "string",
  numrange: "string",
  tsrange: "string",
  tstzrange: "string",
  daterange: "string",
};

/**
 * Resolve a pgsql-ast-parser data-type expression to a TypeScript type string.
 *
 * Handles arrays, user-defined enums, parameterised types (e.g. varchar(255)),
 * and falls back to `"any"` for unknown types.
 */
export function resolveType(
  expr: any,
  enums: ReadonlyMap<string, string[]> = new Map(),
): string {
  if (!expr) return "any";

  // Array types → recurse on the element type
  if (expr.kind === "array") {
    return `${resolveType(expr.elementType, enums)}[]`;
  }

  const typeName: string | undefined = expr.name?.toLowerCase();
  if (!typeName) return "any";

  // Known enum → use the enum's own name as the TS type
  if (enums.has(typeName)) return typeName;

  // Direct hit in the type map
  if (PG_TO_TS[typeName]) return PG_TO_TS[typeName];

  // Parameterised types like varchar(255) — strip modifiers and retry
  if (expr.modifiers?.length) {
    const TEXT_ALIASES = new Set(["varchar", "char", "character varying"]);
    if (TEXT_ALIASES.has(typeName)) return "string";
    return resolveType({ ...expr, modifiers: undefined }, enums);
  }

  return "any";
}
