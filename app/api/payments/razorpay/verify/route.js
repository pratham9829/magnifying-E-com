import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPaymentSignature, razorpayEnabled } from "@/lib/razorpay";
import { markPaid, addEvent } from "@/lib/orders";

// POST { razorpay_order_id, razorpay_payment_id, razorpay_signature } from Razorpay Checkout's handler.
// The order is marked paid only if the HMAC signature matches our key secret.
export async function POST(req) {
  if (!razorpayEnabled()) return NextResponse.json({ error: "Payments not configured" }, { status: 400 });
  const body = await req.json().catch(() => ({}));
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = body;
  if (!orderId || !paymentId || !signature) return NextResponse.json({ error: "Missing payment details" }, { status: 400 });
  const order = await prisma.order.findUnique({ where: { razorpayOrderId: orderId } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (!verifyPaymentSignature(orderId, paymentId, signature)) {
    await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "FAILED" } });
    await addEvent(order.id, order.status, "Payment signature verification failed");
    return NextResponse.json({ error: "Payment could not be verified" }, { status: 400 });
  }
  await markPaid(order, paymentId);
  return NextResponse.json({ ok: true, number: order.number });
}
