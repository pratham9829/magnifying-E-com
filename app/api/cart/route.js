import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ items: [] }, { status: 401 });
  const rows = await prisma.cartItem.findMany({ where: { userId: user.id }, include: { product: { select: { slug: true, isActive: true } } } });
  return NextResponse.json({ items: rows.filter((r) => r.product.isActive).map((r) => ({ slug: r.product.slug, qty: r.qty })) });
}

// PUT { items: [{ slug, qty }] } — replaces the signed-in user's cart
export async function PUT(req) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const items = Array.isArray(body.items) ? body.items.slice(0, 200) : [];
  const slugs = items.map((i) => String(i.slug));
  const products = await prisma.product.findMany({ where: { slug: { in: slugs }, isActive: true }, select: { id: true, slug: true } });
  const idOf = Object.fromEntries(products.map((p) => [p.slug, p.id]));
  const data = items
    .filter((i) => idOf[i.slug])
    .map((i) => ({ userId: user.id, productId: idOf[i.slug], qty: Math.max(1, Math.min(999, parseInt(i.qty) || 1)) }));
  await prisma.$transaction([prisma.cartItem.deleteMany({ where: { userId: user.id } }), ...data.map((d) => prisma.cartItem.create({ data: d }))]);
  return NextResponse.json({ ok: true, count: data.length });
}
