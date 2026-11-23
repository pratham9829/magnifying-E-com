# Magnifying ECOM — Magnifying Solutions IT hardware store

Next.js 16 (App Router) + Prisma. B2C shopping and B2B dealer features in one app:
catalogue with advanced filters, live search, comparison, cart and wishlist (synced to
the account), customer accounts, dealer programme with hidden dealer pricing, RFQ with
Excel/CSV upload, multi-step checkout (Razorpay / bank transfer / optional COD), orders
with tracking and GST invoices, support tickets, and an admin dashboard.

## Quick start (local)

```bash
npm install                 # also runs `prisma generate`
cp .env.example .env        # then edit values (see below)
npm run db:setup            # creates the SQLite DB and seeds categories, brands, 101 products, admin
npm run dev                 # http://localhost:3000
```

Sign in at `/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env` → you land on `/admin`.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | `file:./dev.db` locally; a Postgres URL in production |
| `NEXT_PUBLIC_SITE_URL` | yes | Canonical URLs, sitemap, Open Graph, links in emails |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | for seeding | First admin account (password ≥ 10 chars) |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | for online payment | UPI / cards / net banking. Without them checkout offers bank transfer only |
| `RAZORPAY_WEBHOOK_SECRET` | recommended | Confirms payments even if the customer closes the browser |
| `ENABLE_COD` | optional | `"true"` to offer cash on delivery |
| `COMPANY_GSTIN` | for tax invoices | Printed on invoices. Until set, invoices are issued as *proforma* |
| `RESEND_API_KEY`, `MAIL_FROM` | for email | Password reset, order, quotation and dealer emails. Without it, emails print to the server console |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_UPLOAD_PRESET` | for uploads on Vercel | Admin product-image uploads. Without it, files go to `public/uploads` (fine locally / on a VPS, not on Vercel) |

## Razorpay setup
1. Create keys in the Razorpay Dashboard (test mode first) → set `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`.
2. Add a webhook: `https://YOUR_DOMAIN/api/payments/razorpay/webhook`, events `payment.captured`, `order.paid`, `payment.failed`; copy its secret to `RAZORPAY_WEBHOOK_SECRET`.
3. Orders are created server-side with server-computed totals; an order is only marked **Paid** after the payment signature (or webhook signature) is verified. Card/UPI details never touch this server.

## Deploying to Vercel
1. Vercel → project → **Storage → Create Database → Neon (Postgres)** → connect it to the project
   (this adds `DATABASE_URL` automatically). Any PostgreSQL URL works.
2. Vercel → **Settings → Environment Variables**: add `NEXT_PUBLIC_SITE_URL` (your domain),
   `ADMIN_EMAIL`, `ADMIN_PASSWORD`, plus the optional keys above.
3. Redeploy. The build automatically switches Prisma to PostgreSQL (`prisma/select-provider.mjs`),
   creates/updates the tables and seeds anything missing (`prisma/deploy-db.mjs`). Existing data is
   never overwritten, so admin edits survive redeploys.
4. Configure Cloudinary for admin image uploads and Resend for email.

If `DATABASE_URL` is missing or isn't a Postgres URL, the build stops with a message explaining what to set.
To deliberately overwrite catalogue rows from `/data`, run `npm run db:refresh-catalogue` against that database.

## Scripts
- `npm run dev` / `npm run build` / `npm start`
- `npm run db:push` — sync schema to the database
- `npm run db:seed` — idempotent seed (safe to re-run; updates catalogue data from `data/`)

## Where things live
- `prisma/schema.prisma` — data model · `prisma/seed.mjs` — seed
- `lib/` — auth (sessions, bcrypt), products (dealer-price protection), pricing (GST, delivery), orders, Razorpay, mail, validation, BOM parser
- `app/actions/` — server actions (auth, checkout, orders, dealer, admin, public forms)
- `app/api/` — cart/wishlist sync, search suggestions, product lookup, Razorpay verify + webhook
- `app/admin/` — admin dashboard (role-checked in the layout **and** in every action)
- `data/site.js` — company details, desks, bank info · `data/taxonomy.js` — categories + legacy redirects

## Security notes
- Passwords hashed with bcrypt; sessions are random tokens in httpOnly cookies (only a SHA-256 hash is stored).
- Dealer prices are stripped server-side for anyone who isn't an approved dealer (never sent to the browser).
- Checkout re-reads prices and stock from the database; stock is decremented atomically.
- Login, sign-up, forms and orders are rate-limited per IP (in-memory; use Redis for multi-instance deployments).
- Orders are visible only to their owner, the browser that placed them (httpOnly cookie), or admins.
