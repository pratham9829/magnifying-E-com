// Catalogue queries. Products are always converted with toPublic() before they
// reach a page or client component, so dealer prices never leak to other users.
import { cache } from "react";
import { prisma, parseJSON } from "./db";
import { getCurrentUser, isApprovedDealer } from "./auth";

export function toPublic(row, viewer) {
  const dealer = isApprovedDealer(viewer) && typeof row.dealerPrice === "number";
  const images = parseJSON(row.images);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    sku: row.sku,
    hsn: row.hsn,
    brand: row.brand?.name || "",
    brandSlug: row.brand?.slug || "",
    category: row.category?.slug || "",
    categoryName: row.category?.name || "",
    sub: row.sub,
    price: dealer ? row.dealerPrice : row.price,
    listPrice: row.price,
    isDealerPrice: dealer,
    mrp: row.mrp,
    wasPrice: row.wasPrice,
    stock: row.stock,
    img: images[0] || null,
    images,
    rep: row.imageIsRep,
    summary: row.summary,
    overview: row.overview,
    highlights: parseJSON(row.highlights),
    features: parseJSON(row.features),
    specs: parseJSON(row.specs),
    warranty: row.warranty,
    source: row.sourceUrl,
    tags: row.tags ? row.tags.split(",").filter(Boolean) : [],
    views: row.views,
    salesCount: row.salesCount,
    createdAt: row.createdAt.getTime(),
  };
}

/** Small card-sized version for client components (drops long text). */
export const toCard = (p) => {
  const { overview, features, highlights, specs, ...rest } = p;
  return { ...rest, specs: specs.flatMap((g) => g.rows).slice(0, 40) };
};

export const getAllProducts = cache(async () => {
  const [rows, viewer] = await Promise.all([
    prisma.product.findMany({ where: { isActive: true }, include: { brand: true, category: true }, orderBy: { createdAt: "desc" } }),
    getCurrentUser(),
  ]);
  return rows.map((r) => toPublic(r, viewer));
});

export const getProductBySlug = cache(async (slug) => {
  const [row, viewer] = await Promise.all([
    prisma.product.findUnique({ where: { slug }, include: { brand: true, category: true } }),
    getCurrentUser(),
  ]);
  if (!row || !row.isActive) return null;
  return toPublic(row, viewer);
});

export const getCategories = cache(async () => {
  const [cats, counts] = await Promise.all([
    prisma.category.findMany({ orderBy: { sort: "asc" } }),
    prisma.product.groupBy({ by: ["categoryId"], where: { isActive: true }, _count: true }),
  ]);
  const n = Object.fromEntries(counts.map((c) => [c.categoryId, c._count]));
  return cats.map((c) => ({ id: c.id, slug: c.slug, name: c.name, blurb: c.blurb, icon: c.icon, subs: parseJSON(c.subs), count: n[c.id] || 0 }));
});

export const getBrands = cache(async () => {
  const [brands, counts] = await Promise.all([
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.product.groupBy({ by: ["brandId"], where: { isActive: true }, _count: true }),
  ]);
  const n = Object.fromEntries(counts.map((c) => [c.brandId, c._count]));
  return brands.map((b) => ({ ...b, count: n[b.id] || 0 }));
});

const norm = (s) => String(s || "").toLowerCase();
export function matchesQuery(p, q) {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const hay = norm(`${p.name} ${p.brand} ${p.sku} ${p.sub} ${p.categoryName} ${p.hsn || ""}`);
  return terms.every((t) => hay.includes(t));
}

export function scoreQuery(p, q) {
  const s = norm(q);
  let score = 0;
  if (norm(p.sku) === s) score += 100;
  if (norm(p.sku).startsWith(s)) score += 40;
  if (norm(p.name).startsWith(s)) score += 25;
  if (norm(p.brand) === s) score += 20;
  if (norm(p.name).includes(s)) score += 10;
  return score + Math.min(p.stock, 500) / 100;
}

export async function searchProducts(q, limit = 200) {
  const all = await getAllProducts();
  return all.filter((p) => matchesQuery(p, q)).sort((a, b) => scoreQuery(b, q) - scoreQuery(a, q)).slice(0, limit);
}
