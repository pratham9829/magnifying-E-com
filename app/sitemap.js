import { prisma } from "@/lib/db";

const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const STATIC = ["", "/categories", "/brands", "/search", "/deals", "/quotation", "/dealer-register", "/support", "/contact", "/about", "/faq", "/rma", "/track-order", "/shipping-policy", "/returns-policy", "/terms", "/privacy"];

export default async function sitemap() {
  const [products, cats, brands] = await Promise.all([
    prisma.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    prisma.category.findMany({ select: { slug: true } }),
    prisma.brand.findMany({ select: { slug: true, _count: { select: { products: true } } } }),
  ]);
  const now = new Date();
  return [
    ...STATIC.map((p) => ({ url: `${base}${p}`, lastModified: now, changeFrequency: p === "" ? "daily" : "monthly", priority: p === "" ? 1 : 0.5 })),
    ...cats.map((c) => ({ url: `${base}/category/${c.slug}`, lastModified: now, changeFrequency: "daily", priority: 0.8 })),
    ...brands.filter((b) => b._count.products).map((b) => ({ url: `${base}/brand/${b.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.6 })),
    ...products.map((p) => ({ url: `${base}/product/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly", priority: 0.7 })),
  ];
}
