# pg2ts — Launch & Growth Playbook

## The opportunity

There is no dominant, standalone, zero-config tool that turns raw PostgreSQL DDL into
TypeScript types. The existing options are either locked inside ORMs (Prisma, Drizzle),
require a live database connection (pgtyped, Zapatos), or are abandoned GitHub repos.

pg2ts fills a genuine gap: **paste SQL, get types. No database. No ORM. No config.**

---

## Phase 1 — Ship it (week 1–2)

### Publish to npm

This is the single highest-leverage move. Most TypeScript developers discover tools
through npm, not GitHub.

- Package name candidates: `pg2ts`, `sql2ts-cli`, `pgsql-typegen`
- Ship as a CLI (`npx pg2ts schema.sql`) — zero install friction
- Add a `bin` field in package.json so it works as a global command
- Support both Bun and Node runtimes (swap `Bun.stdin.text()` with a
  Node-compatible fallback behind a runtime check)
- Include the README you already have — it's good enough to ship

### GitHub presence

- Pick a clear repo name: `pg2ts`
- Add a one-line description that sells it:
  "Generate TypeScript interfaces, types, or Zod schemas from PostgreSQL DDL — no database required."
- Add topics: `typescript`, `postgresql`, `codegen`, `zod`, `cli`, `developer-tools`
- Include a `CONTRIBUTING.md` with setup instructions
- Add a GitHub Action that runs on PRs (lint + a small test suite)
- Add a LICENSE file (MIT is fine for maximum adoption)

### Seed initial credibility

- Star your own repo from a few accounts (just kidding — but do share it with
  friends who will genuinely star it)
- Write 3–5 tests that double as living documentation
- Add a `CHANGELOG.md` so early adopters see momentum

---

## Phase 2 — Get users (week 2–6)

### Content marketing (free, high ROI)

1. **"I built pg2ts" post on r/typescript and r/node**
   - Show a before/after: raw SQL → clean TypeScript
   - Keep it short, link to the repo
   - Reddit loves "I built a thing" posts when they solve a real pain

2. **Twitter/X thread**
   - Hook: "I got mass frustrated of manually syncing my PostgreSQL schema with TypeScript types.
     So I built a CLI that does it in one command."
   - Show a GIF of it running in the terminal
   - Tag TypeScript influencers (Matt Pocock, Theo, etc.)

3. **Dev.to / Hashnode article**
   - Title: "Stop writing TypeScript types by hand — generate them from your SQL schema"
   - Walk through a real use case
   - End with a CTA to star the repo

4. **Hacker News "Show HN"**
   - Title: "Show HN: pg2ts – Generate TypeScript from PostgreSQL DDL, no DB required"
   - HN loves CLI tools that do one thing well
   - Post on a weekday morning (US Eastern) for best visibility

### Community seeding

- Answer StackOverflow questions about "postgresql typescript types" and mention
  pg2ts where relevant (don't spam — be genuinely helpful)
- Drop it in relevant Discord servers: TypeScript Community, Bun, Drizzle, etc.
- Submit to tool directories: awesome-typescript, awesome-postgresql lists on GitHub

### Integrations that bring users to you

- **VS Code extension** — right-click a `.sql` file → "Generate TypeScript types"
  This is a massive distribution channel. VS Code marketplace has millions of users.
- **GitHub Action** — auto-generate types on every migration commit
  (`uses: yourorg/pg2ts-action@v1`). CI integration makes pg2ts sticky.
- **Playground website** — paste SQL on the left, get TypeScript on the right.
  Host on Vercel. This is your best top-of-funnel for organic search traffic.

---

## Phase 3 — Expand the tool (month 2–4)

### More output formats (each one brings a new audience)

| Format | Why it matters |
| --- | --- |
| **Drizzle ORM schemas** | Drizzle is the fastest-growing TS ORM right now |
| **Kysely types** | Kysely users need exactly this tool |
| **tRPC routers** | Auto-generate input/output schemas from tables |
| **TypeBox schemas** | Popular in Fastify ecosystem |
| **Arktype definitions** | Emerging runtime validation library |
| **JSON Schema** | Universal — used by OpenAPI, Fastify, etc. |

Each new format is a new keyword to rank for, a new community to share in, and a
new reason for someone to switch from a competitor.

### More input sources

- MySQL DDL → TypeScript (huge market, different parser)
- SQLite DDL → TypeScript
- `pg_dump` output (already works, but document it explicitly)
- Prisma schema → TypeScript (reverse direction from what Prisma does)
- Read from a live database connection string (`--connection postgres://...`)

### Developer experience

- Watch mode: `pg2ts --watch schema.sql -o types.ts` — regenerate on file change
- Config file: `pg2ts.config.json` for projects that use it repeatedly
- Custom type overrides: `--map jsonb=Record<string,unknown>`
- `--strict` flag that uses `unknown` instead of `any` for json/jsonb
- Table filtering: `--include users,orders` or `--exclude migrations`

---

## Phase 4 — Monetize (month 3+)

### Path A: Open-core (recommended)

Keep the CLI free and open source. Build paid features on top:

| Free (CLI) | Paid |
| --- | --- |
| interfaces, types, zod | Drizzle, Kysely, tRPC, TypeBox |
| File input | Live DB connection |
| Manual runs | Watch mode + CI integration |
| Single schema | Multi-schema / multi-database |

Sell via a license key that unlocks pro generators.
Price: $29 one-time for indie / $99/seat for teams.

### Path B: SaaS playground

The web playground (paste SQL → get types) becomes a freemium product:

- **Free tier**: 5 conversions/day, basic formats
- **Pro tier ($8/mo)**: unlimited, all formats, saved schemas, team sharing, API access
- **API tier ($29/mo)**: programmatic access for CI pipelines

This has recurring revenue potential and is easy to build with the architecture
you already have (generators are pure functions — just call them server-side).

### Path C: Sponsor + consulting

- Add GitHub Sponsors and Open Collective to the repo
- Offer paid support / custom generator development ($150–300/hr)
- This works surprisingly well for niche dev tools with a loyal user base

### Path D: Acquisition / hire magnet

Even if pg2ts never makes direct money, a popular open-source tool with 1k+ stars:

- Gets you inbound job offers from companies that use it
- Builds your reputation as a TypeScript/PostgreSQL expert
- Can be acquired by a larger dev tools company (Vercel, Supabase, Neon, etc.)

---

## Competitive landscape & positioning

| Tool | Needs DB? | Standalone? | Zod? | Status |
| --- | --- | --- | --- | --- |
| **pg2ts (you)** | No | Yes | Yes | Active |
| Prisma | Yes | No (ORM) | Via plugin | Active |
| pgtyped | Yes | Yes | No | Slow |
| Zapatos | Yes | Yes | No | Slow |
| sql-ts | Yes | Yes | No | Abandoned |
| Drizzle Kit | Yes | No (ORM) | Built-in | Active |
| schemats | Yes | Yes | No | Abandoned |

Your positioning:
> **"The only tool that generates TypeScript from SQL alone — no database, no ORM, no config."**

That one sentence is your entire marketing strategy. Repeat it everywhere.

---

## Priority ranking

If you can only do 5 things, do these:

1. **Publish to npm** — without this, nothing else matters
2. **Web playground** — your best SEO and conversion funnel
3. **Show HN + Reddit post** — one-time effort, long-tail traffic
4. **VS Code extension** — distribution moat
5. **Drizzle/Kysely generators** — ride the wave of growing ecosystems

---

## Naming & branding

`pg2ts` is short, memorable, and searchable. Stick with it.

If you build the web playground, grab `pg2ts.dev` or `pg2ts.com`.
The `.dev` TLD signals developer tooling and is relatively cheap.

---

## One last thing

Ship imperfect. The README is done, the code works, the architecture is clean.
The only thing between you and users is hitting `npm publish`.
Do that today. Polish tomorrow.