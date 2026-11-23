// Order helpers shared by checkout, payment verification, admin and tracking.
import { prisma, parseJSON } from "./db";
import { sendMail, siteUrl } from "./mail";
import { rupee, label } from "./pricing";
import { SITE } from "@/data/site";

export const ETA_DAYS = { pickup: 0, local: 0, jaipur: 0, courier: 4 };

export async function addEvent(orderId, status, note) {
  await prisma.orderEvent.create({ data: { orderId, status, note } });
}

/** Mark an order paid (idempotent). Called from signature verification and the webhook. */
export async function markPaid(order, paymentId) {
  if (order.paymentStatus === "PAID") return order;
  const updated = await prisma.order.update({
    where: { id: order.id },
    data: { paymentStatus: "PAID", razorpayPaymentId: paymentId, status: order.status === "PENDING" ? "CONFIRMED" : order.status },
  });
  await addEvent(order.id, "CONFIRMED", `Payment received via Razorpay (${paymentId})`);
  await bumpSales(order.id);
  await orderEmail(updated, "Payment received — your order is confirmed");
  return updated;
}

export async function bumpSales(orderId) {
  const items = await prisma.orderItem.findMany({ where: { orderId } });
  for (const i of items) {
    if (i.productId) await prisma.product.update({ where: { id: i.productId }, data: { salesCount: { increment: i.qty } } }).catch(() => {});
  }
}

export async function orderEmail(order, headline) {
  const items = order.items || (await prisma.orderItem.findMany({ where: { orderId: order.id } }));
  const lines = items.map((i) => `• ${i.qty} × ${i.name} (${i.sku}) — ${rupee(i.price * i.qty)}`).join("\n");
  await sendMail({
    to: order.email,
    subject: `${headline} · ${order.number}`,
    text: `${headline}\n\nOrder ${order.number}\nStatus: ${label(order.status)} · Payment: ${label(order.paymentStatus)}\n\n${lines}\n\nTotal (incl. GST): ${rupee(order.total)}\n\nTrack your order: ${siteUrl()}/track-order?order=${order.number}\n\n— ${SITE.company}`,
  });
}

export const orderAddress = (o, which = "shipping") => parseJSON(o[which], {});

/** Restore stock when an order is cancelled (only if it had been deducted). */
export async function restock(orderId) {
  const items = await prisma.orderItem.findMany({ where: { orderId } });
  for (const i of items) {
    if (i.productId) await prisma.product.update({ where: { id: i.productId }, data: { stock: { increment: i.qty } } }).catch(() => {});
  }
}
