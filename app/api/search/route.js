import { NextResponse } from "next/server";
import { searchProducts, getCategories, getBrands } from "@/lib/products";

// GET /api/search?q= → live suggestions (products by name / brand / model / SKU, plus matching categories & brands)
export async function GET(req) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().slice(0, 80);
  if (q.length < 2) return NextResponse.json({ products: [], categories: [], brands: [] });
  const [products, cats, brands] = await Promise.all([searchProducts(q, 8), getCategories(), getBrands()]);
  const lq = q.toLowerCase();
  return NextResponse.json({
    products: products.map((p) => ({ slug: p.slug, name: p.name, brand: p.brand, sku: p.sku, price: p.price, img: p.img, stock: p.stock })),
    categories: cats.filter((c) => c.name.toLowerCase().includes(lq) || c.subs.some((s) => s.toLowerCase().includes(lq))).slice(0, 4).map((c) => ({ slug: c.slug, name: c.name })),
    brands: brands.filter((b) => b.name.toLowerCase().includes(lq) && b.count).slice(0, 4).map((b) => ({ slug: b.slug, name: b.name })),
  });
}
