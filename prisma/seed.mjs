// Seeds categories, brands, products (original catalogue + stock sheet + scraped
// official details) and the first admin user. Safe to re-run: everything upserts.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const load = (rel) => import(pathToFileURL(path.join(root, rel)).href);

// Minimal .env loader (prisma CLI loads .env itself, plain node does not)
const envFile = path.join(root, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
  }
}

const prisma = new PrismaClient();
// Default: create missing rows only (safe on every deploy — admin edits are kept).
// `--update` refreshes existing catalogue rows from the files in /data.
const UPDATE = process.argv.includes("--update");
const { TAXONOMY, mapCategory } = await load("data/taxonomy.js");
const { SEED_PRODUCTS, BRANDS } = await load("data/seed-products.js");
const { STOCK_PRODUCTS } = await load("data/stock.js");
const DETAILS = JSON.parse(fs.readFileSync(path.join(root, "data/details.json"), "utf8"));

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const J = (v) => JSON.stringify(v ?? []);

async function main() {
  // Categories
  for (const [i, c] of TAXONOMY.entries()) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: UPDATE ? { name: c.name, blurb: c.blurb, icon: c.icon, subs: J(c.subs), sort: i } : {},
      create: { slug: c.slug, name: c.name, blurb: c.blurb, icon: c.icon, subs: J(c.subs), sort: i },
    });
  }
  const cats = Object.fromEntries((await prisma.category.findMany()).map((c) => [c.slug, c.id]));

  // Brands
  const brandNames = new Set([...BRANDS.map((b) => b.name), ...SEED_PRODUCTS.map((p) => p.brand), ...STOCK_PRODUCTS.map((p) => p.brand)]);
  for (const name of brandNames) {
    await prisma.brand.upsert({ where: { slug: slugify(name) }, update: UPDATE ? { name } : {}, create: { slug: slugify(name), name } });
  }
  const brands = Object.fromEntries((await prisma.brand.findMany()).map((b) => [b.name, b.id]));

  // Products
  const base = new Date("2026-11-01T10:00:00+05:30").getTime();
  const all = [...SEED_PRODUCTS, ...STOCK_PRODUCTS];
  for (const p of all) {
    const [catSlug, sub] = mapCategory(p);
    const d = DETAILS[p.slug] || {};
    const images = d.images?.length ? d.images : p.img ? [p.img] : [];
    const specs = d.specs?.length ? d.specs : [{ group: "Specifications", rows: p.specs || [] }];
    const tags = (p.tags || []).filter((t) => t !== "stock").join(",");
    const data = {
      name: p.name,
      sku: p.sku,
      hsn: p.hsn || null,
      brandId: brands[p.brand],
      categoryId: cats[catSlug],
      sub,
      price: typeof p.price === "number" ? p.price : null,
      mrp: p.price ? p.mrp || null : null,
      wasPrice: p.was || null,
      stock: p.stock ?? 0,
      images: J(images),
      imageIsRep: d.images?.length ? !!d.rep : !!p.rep,
      summary: p.summary || "",
      overview: d.overview || "",
      highlights: J(d.highlights),
      features: J(d.features),
      specs: J(specs),
      warranty: p.warranty || "",
      sourceUrl: d.source || null,
      tags,
    };
    const existing = await prisma.product.findUnique({ where: { slug: p.slug }, select: { images: true } });
    if (!existing) {
      await prisma.product.create({ data: { slug: p.slug, ...data, createdAt: new Date(base + (p.added ?? -1) * 3600_000) } });
    } else if (UPDATE) {
      await prisma.product.update({ where: { slug: p.slug }, data });
    } else {
      // Add newly sourced photos, but only if the admin hasn't customised this product's images.
      const current = JSON.parse(existing.images || "[]");
      const untouched = current.every((src) => images.includes(src));
      if (untouched && images.length > current.length) {
        await prisma.product.update({ where: { slug: p.slug }, data: { images: J(images) } });
      }
    }
  }

  // Admin user
  const email = (process.env.ADMIN_EMAIL || "").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || "";
  if (email && password.length >= 10) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (!existing) {
      await prisma.user.create({
        data: { email, name: "Administrator", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) },
      });
      console.log(`Admin created: ${email}`);
    } else if (existing.role !== "ADMIN") {
      await prisma.user.update({ where: { email }, data: { role: "ADMIN" } });
      console.log(`Existing user promoted to admin: ${email}`);
    }
  } else {
    console.warn("ADMIN_EMAIL / ADMIN_PASSWORD (min 10 chars) not set — no admin created.");
  }

  const counts = await Promise.all([prisma.category.count(), prisma.brand.count(), prisma.product.count()]);
  console.log(`Seeded: ${counts[0]} categories, ${counts[1]} brands, ${counts[2]} products`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
