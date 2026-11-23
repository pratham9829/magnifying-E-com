import { cookies } from "next/headers";
import { prisma } from "./db";
import { getCurrentUser } from "./auth";

/** Load an order if the current visitor may see it: owner, admin, or the browser that placed it. */
export async function getAccessibleOrder(number) {
  const order = await prisma.order.findUnique({
    where: { number: String(number) },
    include: { items: { include: { product: { select: { slug: true, images: true, isActive: true } } } }, events: { orderBy: { createdAt: "asc" } } },
  });
  if (!order) return null;
  const user = await getCurrentUser();
  if (user?.role === "ADMIN") return order;
  if (user && order.userId === user.id) return order;
  const mine = ((await cookies()).get("ms_orders")?.value || "").split(",");
  if (mine.includes(order.number)) return order;
  return null;
}
