// XML sitemap served at /sitemap.xml — regenerated from the database every hour.
// Includes every public page, category, brand (with products) and active product,
// plus product image URLs for Google Images.
import { prisma, parseJSON } from "@/lib/db";
import { SITE_URL, absImg } from "@/lib/schema";

// Generated on request (cached for an hour) — never at build time, so a build can't fail on it.
export const dynamic = "force-dynamic";
export const revalidate = 3600;

const STATIC = [
  ["", "daily", 1.0],
  ["/categories", "weekly", 0.8],
  ["/brands", "weekly", 0.6],
  ["/search", "daily", 0.6],
  ["/deals", "daily", 0.7],
  ["/quotation", "monthly", 0.6],
  ["/dealer-register", "monthly", 0.6],
  ["/support", "monthly", 0.5],
  ["/contact", "monthly", 0.5],
  ["/about", "monthly", 0.5],
  ["/faq", "monthly", 0.5],
  ["/rma", "monthly", 0.4],
  ["/track-order", "monthly", 0.4],
  ["/shipping-policy", "yearly", 0.3],
  ["/returns-policy", "yearly", 0.3],
  ["/terms", "yearly", 0.2],
  ["/privacy", "yearly", 0.2],
  ["/pages", "monthly", 0.3],
];

export default async function sitemap() {
  let products = [], cats = [], brands = [];
  try {
    [products, cats, brands] = await Promise.all([
      prisma.product.findMany({ where: { isActive: true }, select: { slug: true, name: true, images: true, updatedAt: true, categoryId: true, brandId: true } }),
      prisma.category.findMany({ select: { id: true, slug: true } }),
      prisma.brand.findMany({ select: { id: true, slug: true } }),
    ]);
  } catch (e) {
    console.error("[sitemap] database unavailable — serving static pages only", e.message);
  }
  const latest = (ids, key) => {
    const dates = products.filter((p) => ids === p[key]).map((p) => p.updatedAt.getTime());
    return dates.length ? new Date(Math.max(...dates)) : undefined;
  };
  const newest = products.length ? new Date(Math.max(...products.map((p) => p.updatedAt.getTime()))) : new Date();

  return [
    ...STATIC.map(([path, changeFrequency, priority]) => ({ url: `${SITE_URL}${path}`, lastModified: path === "" || path === "/deals" || path === "/search" ? newest : undefined, changeFrequency, priority })),
    ...cats.map((c) => ({ url: `${SITE_URL}/category/${c.slug}`, lastModified: latest(c.id, "categoryId"), changeFrequency: "daily", priority: 0.8 })),
    ...brands
      .filter((b) => products.some((p) => p.brandId === b.id))
      .map((b) => ({ url: `${SITE_URL}/brand/${b.slug}`, lastModified: latest(b.id, "brandId"), changeFrequency: "weekly", priority: 0.6 })),
    ...products.map((p) => ({
      url: `${SITE_URL}/product/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
      images: parseJSON(p.images).filter((s) => !s.startsWith("/uploads/products/")).slice(0, 5).map(absImg),
    })),
  ];
}
