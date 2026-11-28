# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Next.js version warning

`AGENTS.md` says this Next.js (16.x) has breaking changes vs. training data. Read relevant guide in `node_modules/next/dist/docs/` before writing Next code. Heed deprecation notices.

## Commands

- `npm run dev` / `build` / `start` — Next.js
- `npm run lint` — ESLint (flat config, `eslint.config.mjs`)
- `npm run typecheck` — `tsc --noEmit`
- `npm run db:generate` — generate Drizzle migrations into `./drizzle`
- `npm run db:migrate` / `db:push` / `db:studio` — apply migrations, push schema directly, open Drizzle Studio
- `npm run db:seed` — upsert categories/products/images/stock

No test framework configured.

## Architecture

Next.js App Router (`src/app`), TypeScript, Tailwind v4, path alias `@/*` → `src/*`.

- **DB**: local PostgreSQL via `pg` Pool + Drizzle (`drizzle-orm/node-postgres`). `src/db/index.ts` exports `db` and `pool` (throws at import if `DATABASE_URL` unset). Schema in `src/db/schema.ts`. `drizzle.config.ts` reads `.env.local` then `.env`.
- **Catalog**: ALL storefront content comes from the DB via `src/lib/catalog-queries.ts` (products, collections, hero/editorial `content_blocks`). `src/lib/catalog.ts` holds only types + pure helpers. Don't hardcode content back into code.
- **Routes**: `/new` (all products), `/[collection]` (any collection slug: women, men, accessories, winter-edit), `/collections`, `/products/[slug]`. Header nav = "New" + `featured` collections from the DB.
- **Loading UI**: `src/components/loader.tsx` (`Loader`, `SectionLoader`; wordmark + sweeping hairline, CSS in `globals.css` `.loader-*`). Wrap every DB-reading async component in `<Suspense fallback={<SectionLoader/>}>`; root `app/loading.tsx` covers route transitions.
- **Auth**: Better Auth, email+password enabled, using Drizzle adapter (`provider: "pg"`) and `nextCookies()` plugin. Server config `src/lib/auth.ts`; React client `src/lib/auth-client.ts`; handler mounted at `src/app/api/auth/[...all]/route.ts`.
- Better Auth needs its tables (user/session/account/verification) in `src/db/schema.ts` — not yet there; generate with Better Auth CLI, then run Drizzle migration.

## Database conventions

- **Local Postgres only.** Don't use Neon / `@neondatabase/serverless` / `drizzle-orm/neon-http`.
- **Migrations are versioned**: edit `schema.ts` → `db:generate` → review the SQL → `db:migrate`. Don't use `db:push` for real changes; never edit an applied migration.
- **Money is integer cents** (`price_cents`). Convert to dollars only in the query layer (`catalog-queries.ts`) so UI/`formatPrice` keep working with plain numbers. USD is implicit; no currency column.
- **Separate tables, not columns**: categories are a real table (no free-text); product images live in `product_images` (many per product, `sort_order` 0 = cover); stock lives in its own 1:1 `stock` table. Stock state (`in/low/out`) is derived in code, never stored.
- **Collections** (Women/Men/Accessories/Winter Edit) are many-to-many with products via `product_collections`; they're separate from categories. `featured` = shown in nav/home.
- **Sample data changes** = update `src/db/seed-data.ts` AND add a custom migration (`drizzle-kit generate --custom --name=...`) with idempotent `ON CONFLICT DO NOTHING` inserts mirroring it.
- **Keys**: uuid PKs; `slug` is the public URL key.
- **Product lists order by `created_at DESC, id`** (newest first, `id` as tiebreak). Related products: same category first, then the rest.
- **Reads are cached**: DB readers use `'use cache'` + `cacheLife("minutes")` + tags (`products`, `product-<slug>`, `collections`, `collection-<slug>`, `content`). After mutating data, call `revalidateTag`. A running dev server can show stale data for up to a minute after direct DB/seed changes.
- **Seeding**: `npm run db:seed` is idempotent (ordered upserts; source data in `src/db/seed-data.ts`). The DB must be migrated and seeded before `next build` because `generateStaticParams` reads slugs from it.
- Better Auth tables are not part of the catalog schema yet; add them in their own migration.

## Env

Copy `.env.example`: `DATABASE_URL` (local Postgres connection string), `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`.
