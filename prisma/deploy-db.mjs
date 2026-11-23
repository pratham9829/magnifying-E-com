// Build-time database step.
// - On Vercel: requires a PostgreSQL DATABASE_URL, creates/updates tables (prisma db push)
//   and seeds anything missing (categories, brands, products, admin). Existing rows are
//   never overwritten, so changes made in the admin dashboard survive redeploys.
// - Locally: does nothing (use `npm run db:setup`).
import { execSync } from "node:child_process";

const onVercel = !!process.env.VERCEL;
const url = process.env.DATABASE_URL || "";
const isPostgres = /^postgres(ql)?:\/\//i.test(url);

const fail = (msg) => {
  console.error(`\n\x1b[31m✖ ${msg}\x1b[0m\n`);
  process.exit(1);
};

if (!onVercel && !process.env.DB_DEPLOY) {
  console.log("[db] local build — skipping schema push/seed (run `npm run db:setup` once)");
  process.exit(0);
}

if (!url) {
  fail(
    "DATABASE_URL is not set.\n" +
      "  This site needs a PostgreSQL database in production.\n" +
      "  Vercel → your project → Storage → Create Database → Neon (Postgres) → Connect to this project,\n" +
      "  or add DATABASE_URL manually under Settings → Environment Variables. Then redeploy."
  );
}
if (!isPostgres) {
  fail(`DATABASE_URL must be a PostgreSQL URL on Vercel (got "${url.split(":")[0]}:"). SQLite files cannot persist on Vercel.`);
}

const run = (cmd, env = process.env) => execSync(cmd, { stdio: "inherit", env });
// Schema changes go over a direct (non-pooled) connection when one is provided (Neon / Vercel Postgres).
const direct = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING || process.env.DIRECT_URL;
console.log(`[db] pushing schema to PostgreSQL${direct ? " (direct connection)" : ""}…`);
run("npx prisma db push --skip-generate", direct ? { ...process.env, DATABASE_URL: direct } : process.env);
console.log("[db] seeding missing data…");
run("node prisma/seed.mjs");
