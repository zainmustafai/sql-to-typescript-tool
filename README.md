# pg2ts

Generate TypeScript interfaces, type aliases, or Zod schemas from PostgreSQL DDL.

Pipe in a `schema.sql` and get back type-safe TypeScript — no running database required.

## Quick start

```bash
# From a file
bun run src/index.ts schema.sql

# From stdin
pg_dump --schema-only mydb | bun run src/index.ts

# Choose an output format
bun run src/index.ts schema.sql --format=zod
```

## Installation

```bash
git clone https://github.com/yourorg/pg2ts.git
cd pg2ts
bun install
```

Requires [Bun](https://bun.sh) v1.0+.

## Usage

```
pg2ts — Generate TypeScript from PostgreSQL DDL

Usage:
  bun run src/index.ts [options] [schema.sql]

  Reads from stdin when no file is provided.

Options:
  --format=<fmt>   Output format: interfaces | types | zod (default: interfaces)
  -h, --help       Show this help message
```

## Output formats

Given this SQL:

```sql
CREATE TABLE user_accounts (
  id         serial       NOT NULL,
  email      varchar(255) NOT NULL,
  name       text,
  is_active  boolean      NOT NULL,
  created_at timestamptz  NOT NULL
);
```

### `--format=interfaces` (default)

```typescript
export interface UserAccounts {
  id: number;
  email: string;
  name: string | null;
  is_active: boolean;
  created_at: Date;
}
```

### `--format=types`

```typescript
export type UserAccounts = {
  id: number;
  email: string;
  name: string | null;
  is_active: boolean;
  created_at: Date;
};
```

### `--format=zod`

```typescript
import { z } from "zod";

export const user_accountsSchema = z.object({
  id: z.number(),
  email: z.string(),
  name: z.string().nullable(),
  is_active: z.boolean(),
  created_at: z.date(),
});
```

## Supported PostgreSQL types

| PostgreSQL | TypeScript |
| --- | --- |
| `int2`, `int4`, `int8`, `smallint`, `integer`, `bigint`, `serial`, `bigserial` | `number` |
| `decimal`, `numeric`, `real`, `float4`, `float8`, `double precision` | `number` |
| `char`, `varchar`, `text`, `citext`, `character varying` | `string` |
| `boolean`, `bool` | `boolean` |
| `timestamp`, `timestamptz`, `date` | `Date` |
| `time`, `timetz`, `interval` | `string` |
| `json`, `jsonb` | `any` |
| `uuid`, `inet`, `cidr`, `macaddr` | `string` |
| `bytea` | `Uint8Array` |
| `point`, `line`, `polygon`, `circle`, … | `string` |
| `int4range`, `tstzrange`, `daterange`, … | `string` |
| Arrays (e.g. `text[]`) | `T[]` (e.g. `string[]`) |

Unrecognised types fall back to `any`.

## Project structure

```
src/
├── index.ts                 # Entry point
├── cli.ts                   # Argument parsing & help text
├── types.ts                 # Shared types and contracts
├── type-map.ts              # PostgreSQL → TypeScript type mapping
├── sql-parser.ts            # SQL splitting, pre-processing, AST extraction
└── generators/
    ├── index.ts             # Generator registry
    ├── utils.ts             # Shared helpers (PascalCase, etc.)
    ├── interface-generator.ts
    ├── type-generator.ts
    └── zod-generator.ts
```

Every output format implements the `CodeGenerator` interface:

```typescript
interface CodeGenerator {
  generate(tables: ParsedTable[]): string;
}
```

Generators never touch the raw AST — they receive a clean `ParsedTable[]` with pre-resolved TypeScript types.

## Adding a new output format

1. Create `src/generators/my-generator.ts` implementing `CodeGenerator`.
2. Add the format name to `OUTPUT_FORMATS` in `src/types.ts`.
3. Register it in `src/generators/index.ts`.

That's it. No other files need to change.

## Limitations

- **No running database needed** — works entirely from DDL text, but this means it can't resolve types defined outside the provided SQL (e.g. extensions or cross-file references).
- **Enum support is partial** — `pgsql-ast-parser` doesn't fully expose `CREATE TYPE ... AS ENUM`, so user-defined enums are mapped to `string` via the `USER-DEFINED` → `text` pre-processing step.
- **Reserved words** — `order` and `user` are auto-quoted during pre-processing. Other reserved words used as bare identifiers may need quoting in the source SQL.
- Statements that fail to parse (e.g. `CREATE EXTENSION`, `GRANT`, PL/pgSQL functions) are silently skipped.

## License

MIT

<!-- # sql-to-typescript-tool

To install dependencies:

```bash
bun install
```

If you want Zod schema output, install Zod:

```bash
bun i zod
```

To run:

```bash
bun run index.ts
```

This project was created using `bun init` in bun v1.3.10. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.

## Overview

Convert PostgreSQL CREATE TABLE statements from a SQL schema file into TypeScript types, interfaces, or Zod schemas. The tool is robust, foolproof, and supports multiple output formats.

## Installation

Install dependencies:

```bash
bun install
```

If you want Zod schema output, install Zod:

```bash
bun i zod
```

## Usage

Run the tool with your SQL schema file:

```bash
bun index.ts schema.sql
```

### Output Format Options

- `--format=interfaces` (default): Output TypeScript interfaces
- `--format=types`: Output TypeScript types
- `--format=zod`: Output Zod schemas (requires Zod installed)

### Example Commands

**TypeScript interfaces:**
```bash
bun index.ts schema.sql --format=interfaces > types.ts
```

**TypeScript types:**
```bash
bun index.ts schema.sql --format=types > types.ts
```

**Zod schemas:**
```bash
bun index.ts schema.sql --format=zod > zodSchemas.ts
```

### Help

Show usage instructions:
```bash
bun index.ts --help
```

## Features

- Foolproof: Silently skips invalid SQL, never crashes
- CLI options for output format
- Converts only valid CREATE TABLE statements
- Works with stdin or file input

## Example Output

**TypeScript interface:**
```typescript
export interface User {
  id: string;
  name: string | null;
  email: string;
}
```

**TypeScript type:**
```typescript
export type User = {
  id: string;
  name: string | null;
  email: string;
};
```

**Zod schema:**
```typescript
import { z } from "zod";
export const UserSchema = z.object({
    id: z.string(),
    name: z.string().nullable(),
    email: z.string()
});
```

## Notes

- Only CREATE TABLE statements are converted.
- Invalid or unsupported SQL is ignored.
- For Zod output, install Zod (`bun i zod`).

## License

MIT -->
