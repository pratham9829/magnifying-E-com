"use server";

// Checkout: the server re-reads every product from the database and recomputes
// prices, discounts, delivery, GST and stock. Nothing the browser sends about
// money is trusted. Online payment is only marked paid after Razorpay's
// signature is verified (see /api/payments/razorpay/verify and the webhook).
import { z } from "zod";
import { headers, cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { getCurrentUser, isApprovedDealer, rateLimit } from "@/lib/auth";
import { computeTotals } from "@/lib/pricing";
import { makeNumber } from "@/lib/validate";
import { razorpayEnabled, razorpayKeyId, createRazorpayOrder } from "@/lib/razorpay";
import { addEvent, orderEmail, bumpSales, ETA_DAYS } from "@/lib/orders";
import { SITE } from "@/data/site";

const phone = z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number");
const address = z.object({
  name: z.string().trim().min(2, "Enter the contact name"),
  phone,
  line1: z.string().trim().min(4, "Enter the address"),
  line2: z.string().trim().optional().default(""),
  city: z.string().trim().min(2, "Enter the city"),
  state: z.string().trim().min(2, "Select the state"),
  pincode: z.string().trim().regex(/^\d{6}$/, "Enter a 6-digit PIN code"),
});
const checkoutSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone,
  businessName: z.string().trim().max(120).optional().default(""),
  gstin: z.string().trim().toUpperCase().regex(/^(\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z])?$/, "Enter a valid GSTIN or leave blank").optional().default(""),
  billing: address,
  shipping: address,
  deliveryMethod: z.enum(["pickup", "jaipur", "courier"]),
  paymentMethod: z.enum(["RAZORPAY", "BANK_TRANSFER", "COD"]),
  items: z.array(z.object({ slug: z.string(), qty: z.number().int().min(1).max(999) })).min(1, "Your cart is empty"),
  notes: z.string().trim().max(500).optional().default(""),
  saveAddress: z.boolean().optional().default(false),
});

export async function placeOrder(input) {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors = {};
    for (const i of parsed.error.issues) fieldErrors[i.path.join(".")] ??= i.message;
    return { error: "Please check the highlighted details.", fieldErrors };
  }
  const d = parsed.data;
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] || "local";
  if (!rateLimit(`order:${ip}`, 15)) return { error: "Too many order attempts. Please wait a few minutes." };

  if (d.paymentMethod === "RAZORPAY" && !razorpayEnabled()) return { error: "Online payment is not available yet. Choose bank transfer." };
  if (d.paymentMethod === "COD" && process.env.ENABLE_COD !== "true") return { error: "Cash on delivery is not available." };

  const user = await getCurrentUser();
  const dealer = isApprovedDealer(user);
  const products = await prisma.product.findMany({ where: { slug: { in: d.items.map((i) => i.slug) }, isActive: true } });
  const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));

  const lines = [];
  for (const item of d.items) {
    const p = bySlug[item.slug];
    if (!p) return { error: "An item in your cart is no longer available. Please review your cart." };
    const price = dealer && typeof p.dealerPrice === "number" ? p.dealerPrice : p.price;
    if (typeof price !== "number" || price <= 0) return { error: `${p.name} is price-on-request. Remove it and request a quotation instead.` };
    if (p.stock < item.qty) return { error: `Only ${p.stock} unit${p.stock === 1 ? "" : "s"} of ${p.name} in stock. Please reduce the quantity.` };
    lines.push({ product: p, qty: item.qty, price, wasPrice: dealer ? null : p.wasPrice });
  }
  const totals = computeTotals(lines.map((l) => ({ price: l.price, qty: l.qty, wasPrice: l.wasPrice })), d.deliveryMethod);
  const number = makeNumber("MS");
  const eta = new Date(Date.now() + (ETA_DAYS[d.deliveryMethod] ?? 4) * 86400_000);

  // Create order + deduct stock atomically (conditional decrement guards against overselling)
  let order;
  try {
    order = await prisma.$transaction(async (tx) => {
      for (const l of lines) {
        const res = await tx.product.updateMany({ where: { id: l.product.id, stock: { gte: l.qty } }, data: { stock: { decrement: l.qty } } });
        if (res.count !== 1) throw new Error(`STOCK:${l.product.name}`);
      }
      return tx.order.create({
        data: {
          number,
          userId: user?.id || null,
          email: d.email,
          phone: d.phone,
          businessName: d.businessName || null,
          gstin: d.gstin || null,
          billing: JSON.stringify(d.billing),
          shipping: JSON.stringify(d.shipping),
          deliveryMethod: d.deliveryMethod,
          paymentMethod: d.paymentMethod,
          paymentStatus: d.paymentMethod === "COD" ? "COD" : d.paymentMethod === "BANK_TRANSFER" ? "AWAITING_TRANSFER" : "PENDING",
          status: "PENDING",
          estimatedDelivery: eta,
          notes: d.notes || null,
          ...totals,
          items: { create: lines.map((l) => ({ productId: l.product.id, name: l.product.name, sku: l.product.sku, hsn: l.product.hsn, price: l.price, qty: l.qty })) },
          events: { create: { status: "PENDING", note: "Order placed" } },
        },
        include: { items: true },
      });
    });
  } catch (e) {
    if (String(e.message).startsWith("STOCK:")) return { error: `${e.message.slice(6)} just went out of stock. Please review your cart.` };
    console.error("[checkout] order failed", e);
    return { error: "We couldn't place the order. Please try again." };
  }

  // Remember this browser's orders so guests can open their own confirmation page.
  const jar = await cookies();
  const mine = (jar.get("ms_orders")?.value || "").split(",").filter(Boolean);
  jar.set("ms_orders", [order.number, ...mine].slice(0, 20).join(","), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 90 });

  if (user) {
    await prisma.cartItem.deleteMany({ where: { userId: user.id } });
    if (d.saveAddress && !(await prisma.address.count({ where: { userId: user.id } }))) {
      await prisma.address.create({ data: { userId: user.id, label: "Office", ...d.shipping, line2: d.shipping.line2 || null, isDefault: true } });
    }
  }

  if (d.paymentMethod === "RAZORPAY") {
    try {
      const rzp = await createRazorpayOrder({ amountRupees: order.total, receipt: order.number, notes: { order: order.number } });
      await prisma.order.update({ where: { id: order.id }, data: { razorpayOrderId: rzp.id } });
      return {
        ok: true,
        number: order.number,
        razorpay: { key: razorpayKeyId(), orderId: rzp.id, amount: rzp.amount, currency: rzp.currency, name: SITE.name, email: d.email, contact: d.phone, customer: d.billing.name },
      };
    } catch (e) {
      console.error("[checkout] razorpay order failed", e);
      await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "FAILED" } });
      await addEvent(order.id, "PENDING", "Payment gateway error — order kept; customer can pay by bank transfer");
      return { ok: true, number: order.number, paymentError: "The payment gateway is unavailable right now. Your order is saved — you can pay by bank transfer." };
    }
  }

  if (d.paymentMethod === "COD") await bumpSales(order.id);
  await orderEmail(order, "Order received");
  return { ok: true, number: order.number };
}

export async function checkoutConfig() {
  return { razorpay: razorpayEnabled(), cod: process.env.ENABLE_COD === "true" };
}
