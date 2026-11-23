import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// POST { slug } — counts a product view (drives "Popularity" sorting)
export async function POST(req) {
  const { slug } = await req.json().catch(() => ({}));
  if (typeof slug === "string" && slug.length < 200) {
    await prisma.product.updateMany({ where: { slug }, data: { views: { increment: 1 } } }).catch(() => {});
  }
  return NextResponse.json({ ok: true });
}
