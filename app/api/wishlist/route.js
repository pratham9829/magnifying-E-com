import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ slugs: [] }, { status: 401 });
  const rows = await prisma.wishlistItem.findMany({ where: { userId: user.id }, include: { product: { select: { slug: true } } }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ slugs: rows.map((r) => r.product.slug) });
}

// PUT { slugs: [] } — replaces the signed-in user's wishlist
export async function PUT(req) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const slugs = Array.isArray(body.slugs) ? body.slugs.map(String).slice(0, 300) : [];
  const products = await prisma.product.findMany({ where: { slug: { in: slugs } }, select: { id: true } });
  await prisma.$transaction([
    prisma.wishlistItem.deleteMany({ where: { userId: user.id } }),
    ...products.map((p) => prisma.wishlistItem.create({ data: { userId: user.id, productId: p.id } })),
  ]);
  return NextResponse.json({ ok: true });
}
