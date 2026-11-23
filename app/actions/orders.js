"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getAccessibleOrder } from "@/lib/order-access";
import { addEvent } from "@/lib/orders";
import { razorpayEnabled, razorpayKeyId, createRazorpayOrder } from "@/lib/razorpay";
import { SITE } from "@/data/site";

export async function requestCancellation(_prev, formData) {
  const order = await getAccessibleOrder(formData.get("number"));
  if (!order) return { error: "Order not found." };
  if (!["PENDING", "CONFIRMED", "PROCESSING"].includes(order.status)) return { error: "This order has already shipped and can’t be cancelled online. Contact the dispatch desk." };
  if (order.cancelRequested) return { ok: true };
  const reason = String(formData.get("reason") || "").trim().slice(0, 300) || "No reason given";
  await prisma.order.update({ where: { id: order.id }, data: { cancelRequested: true, cancelReason: reason } });
  await addEvent(order.id, order.status, `Cancellation requested by customer: ${reason}`);
  revalidatePath(`/order/${order.number}`);
  return { ok: true };
}

/** Create a fresh Razorpay order for an unpaid online order (retry after failure/close). */
export async function retryPayment(number) {
  const order = await getAccessibleOrder(number);
  if (!order) return { error: "Order not found." };
  if (order.paymentMethod !== "RAZORPAY" || order.paymentStatus === "PAID" || order.status === "CANCELLED") return { error: "This order doesn’t need online payment." };
  if (!razorpayEnabled()) return { error: "Online payment is not available right now. Please pay by bank transfer." };
  try {
    const rzp = await createRazorpayOrder({ amountRupees: order.total, receipt: `${order.number}-r${Date.now() % 10000}`, notes: { order: order.number } });
    await prisma.order.update({ where: { id: order.id }, data: { razorpayOrderId: rzp.id, paymentStatus: "PENDING" } });
    const billing = JSON.parse(order.billing);
    return { ok: true, razorpay: { key: razorpayKeyId(), orderId: rzp.id, amount: rzp.amount, currency: rzp.currency, name: SITE.name, email: order.email, contact: order.phone, customer: billing.name } };
  } catch (e) {
    console.error("[retryPayment]", e);
    return { error: "The payment gateway is unavailable. Please try again shortly or pay by bank transfer." };
  }
}
