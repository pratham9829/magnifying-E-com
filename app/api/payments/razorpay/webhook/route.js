import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { markPaid, addEvent } from "@/lib/orders";

// Razorpay webhook (Dashboard → Settings → Webhooks → https://YOUR_DOMAIN/api/payments/razorpay/webhook)
// Events: payment.captured, order.paid, payment.failed. Secret = RAZORPAY_WEBHOOK_SECRET.
// Catches payments where the customer closed the browser before the handler ran.
export async function POST(req) {
  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") || "")) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }
  const event = JSON.parse(raw);
  const payment = event.payload?.payment?.entity;
  const orderId = payment?.order_id || event.payload?.order?.entity?.id;
  if (!orderId) return NextResponse.json({ ok: true });
  const order = await prisma.order.findUnique({ where: { razorpayOrderId: orderId } });
  if (!order) return NextResponse.json({ ok: true });

  if (event.event === "payment.captured" || event.event === "order.paid") {
    await markPaid(order, payment?.id || "webhook");
  } else if (event.event === "payment.failed" && order.paymentStatus !== "PAID") {
    await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "FAILED" } });
    await addEvent(order.id, order.status, `Payment failed: ${payment?.error_description || "declined"}`);
  }
  return NextResponse.json({ ok: true });
}
