# Maison — AI-built demo eCommerce store

A luxury-editorial storefront built end-to-end with an AI coding assistant (Claude Code). It covers the full shopping path: browse → search → account → bag → stock-aware checkout with Stripe → thank-you page and order history.

![Home](docs/screenshots/home.png)

## Features

- **Catalog from the database**: products, categories, collections, hero/editorial content, multiple images per product.
- **Search** by product name (`/search?q=coat`).
- **Authentication** with email + password. Passwords are hashed (scrypt) by Better Auth and never stored in plain text.
- **Profile page** (`/account`): your details, current bag, and purchase history.
- **Bag** (`/bag`): per-user, stored in the database; quantities are capped at available stock.
- **Stock management**: out-of-stock products can't be bought. Stock is *reserved* atomically when an order is placed and released if checkout is abandoned, expires, or fails.
- **Orders + Stripe Checkout**: orders are created before payment (`pending` → `paid` / `cancelled`). Success redirects to a thank-you page.
- **Light / dark theme** with a floating toggle (bottom-right). Light is the default; the choice is remembered.
- **Design system**: monochrome, square corners, hairline borders, tracked uppercase labels (see `src/app/globals.css`).

## Screenshots

| Listing | Product |
| --- | --- |
| ![Listing](docs/screenshots/listing.png) | ![Product](docs/screenshots/product.png) |

| Search | Sign up |
| --- | --- |
| ![Search](docs/screenshots/search.png) | ![Sign up](docs/screenshots/sign-up.png) |

| Bag | Account |
| --- | --- |
| ![Bag](docs/screenshots/bag.png) | ![Account](docs/screenshots/account.png) |

| Dark mode |
| --- |
| ![Dark mode](docs/screenshots/home-dark.png) |

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components, Turbopack), React 19 |
| Language / styling | TypeScript, Tailwind CSS v4 |
| Database | Local PostgreSQL via `pg` + Drizzle ORM (versioned migrations) |
| Auth | [Better Auth](https://www.better-auth.com) (Drizzle adapter, `nextCookies()` plugin) |
| Payments | [Stripe Checkout](https://stripe.com/docs/payments/checkout) + webhooks |

## Integrations

### Better Auth
Better Auth is a library that runs inside the app and stores everything in your own Postgres. There is **no hosted project to create**. You only need a secret:

```bash
openssl rand -base64 32   # put the result in BETTER_AUTH_SECRET
```

- Server config: `src/lib/auth.ts` · client: `src/lib/auth-client.ts` · handler: `src/app/api/auth/[...all]/route.ts`
- Tables: `user`, `session`, `account` (holds the hashed password), `verification`.
- Without `BETTER_AUTH_SECRET`, auth endpoints return 500 in production builds.

### Stripe
1. In the [Stripe Dashboard](https://dashboard.stripe.com) switch to **Test mode** → Developers → API keys → copy the secret key into `STRIPE_SECRET_KEY`.
2. **Webhook (local)**: install the Stripe CLI, `stripe login`, then:
   ```bash
   stripe listen \
     --events checkout.session.completed,checkout.session.expired,checkout.session.async_payment_succeeded,checkout.session.async_payment_failed \
     --forward-to localhost:3000/api/stripe/webhook
   ```
   Copy the printed `whsec_…` into `STRIPE_WEBHOOK_SECRET` and restart the dev server.
3. **Webhook (production)**: Developers → Webhooks → Add endpoint → `https://YOUR-DOMAIN/api/stripe/webhook`, select the four events above, then copy the signing secret.
4. Test card: `4242 4242 4242 4242`, any future expiry, any CVC.

How payment is confirmed: Stripe redirects to `/checkout/complete`, which verifies the session with Stripe, marks the order paid and clears the bag, then redirects to `/checkout/success`. The webhook is the safety net (and is what releases stock for abandoned/expired checkouts). A payment that arrives after its order was cancelled is refunded automatically.

## Getting started

Prerequisites: Node 20+, a local PostgreSQL database.

```bash
git clone https://github.com/mdemrulkayes/DemoCommerce.git
cd DemoCommerce
npm install
cp .env.example .env        # then fill in the values
npm run db:migrate          # apply migrations
npm run db:seed             # sample categories, products, stock
npm run dev                 # http://localhost:3000
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Local Postgres connection string |
| `BETTER_AUTH_SECRET` | Signs sessions (required) |
| `BETTER_AUTH_URL` | Public site URL, also used for Stripe redirect URLs |
| `STRIPE_SECRET_KEY` | Stripe secret key (`sk_test_…`) |
| `STRIPE_WEBHOOK_SECRET` | Webhook signing secret (`whsec_…`) |

`.env*` files are git-ignored (only `.env.example` is committed). Never commit real keys.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` / `typecheck` | ESLint / `tsc --noEmit` |
| `npm run db:generate` | Generate a Drizzle migration from `schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Idempotent seed |
| `npm run db:studio` | Drizzle Studio |

The database must be migrated and seeded before `next build` (static params read slugs from the DB).

## Project structure

```
src/
  app/
    page.tsx, new/, [collection]/, collections/, products/[slug]/   storefront
    search/  bag/  account/  sign-in/  sign-up/                      shop + auth pages
    checkout/{complete,success,cancel}/                              post-payment flow
    api/auth/[...all]/  api/stripe/webhook/                          Better Auth + Stripe
    actions.ts                                                       server actions (bag, checkout)
  components/                                                        UI (header, cards, toggle, loader…)
  db/        schema.ts, seed-data.ts, index.ts
  lib/       auth, session, catalog-queries, shop, checkout, stripe
drizzle/                                                             versioned SQL migrations
```

### Data model (highlights)

- Money is **integer cents** (`price_cents`, `total_cents`).
- `products` · `product_images` · `stock` (1:1) · `categories` · `collections` (+ `product_collections`).
- `carts` / `cart_items` (one bag per user), `orders` / `order_items` (price and name snapshot at purchase).
- Order status: `pending` (stock reserved) → `paid`, or `cancelled` (stock released).

## How it was built (prompts)

This project was built through a conversation with Claude Code. The main prompts, in order:

1. **Auth, profile, stock, orders, Stripe**: *"Build authentication using better-auth. User should be able to create account and login. User should have a profile page where they can see previous purchase history and the current bag. Manage the store so we can only sell products in stock; with no stock the user can't purchase. Add an order-placed mechanism and checkout using Stripe (install the needed packages). After successful checkout navigate to a thank-you UI. Use our existing design system. Create the necessary database tables for authentication, orders, stock management and checkout. Must encrypt users' passwords."*
2. **Search, header, Stripe/Better Auth setup**: *"Implement search by product name. After a successful purchase the bag still shows a count in the header. After login show the user's name instead of Account. Show me how to create the Stripe webhook and a valid Better Auth project."*
3. **Fixes**: Stripe CLI `--events` flag; show the full name in the header; resolve the Next.js "blocking prerender (`new Date()`)" insight by rendering the header actions at request time (`await connection()`).
4. **Theme**: *"The design is like dark mode. It should be available in light mode and the default should be light."* then *"Place a toggle which switches light and dark mode as a floating button at the bottom-right corner."*
5. **Publishing**: ignore `.env`, write this README with prompt details, integrations and screenshots, and push to GitHub.

Project rules for the assistant live in [`CLAUDE.md`](CLAUDE.md).

## Notes / limitations

- Demo project: no shipping address, tax, or email receipts beyond what Stripe sends.
- No admin UI; manage products/stock via the seed data or SQL.
- Dev server can show cached catalog data for up to a minute after direct DB edits.
