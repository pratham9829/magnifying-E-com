import { NextResponse } from "next/server";
import { getAllProducts, toCard } from "@/lib/products";

// GET /api/products/lookup?slugs=a,b,c → { products: { slug: card } } (prices for the current viewer)
export async function GET(req) {
  const slugs = (new URL(req.url).searchParams.get("slugs") || "").split(",").filter(Boolean).slice(0, 100);
  const all = await getAllProducts();
  const products = {};
  for (const p of all) if (slugs.includes(p.slug)) products[p.slug] = toCard(p);
  return NextResponse.json({ products });
}
