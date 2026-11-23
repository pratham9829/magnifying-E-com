// Pure pricing helpers — safe to import in client and server code.
export const GST_RATE = 0.18;
export const COURIER_FEE = 340;

export const rupee = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
export const hasPrice = (p) => typeof p?.price === "number" && p.price > 0;
export const savePct = (p) => (p?.wasPrice && hasPrice(p) && p.wasPrice > p.price ? Math.round(((p.wasPrice - p.price) / p.wasPrice) * 100) : 0);

export const DELIVERY_METHODS = [
  { id: "pickup", label: "Counter pickup — 22 Godown, Jaipur", note: "Ready in about 2 hours", fee: 0 },
  { id: "jaipur", label: "Same-day Jaipur delivery", note: "Confirm before 4 PM, delivered by 9 PM", fee: 0 },
  { id: "courier", label: "Pan-India courier", note: "Rajasthan next day · metros 2–3 days · rest of India 3–6 days", fee: COURIER_FEE },
];

export const deliveryFee = (method) => DELIVERY_METHODS.find((m) => m.id === method)?.fee ?? COURIER_FEE;

/** Totals for priced lines: [{ price, qty }]. All amounts in whole rupees. */
export function computeTotals(lines, method = "courier") {
  const priced = lines.filter((l) => typeof l.price === "number");
  const subtotal = priced.reduce((s, l) => s + l.price * l.qty, 0);
  const discount = priced.reduce((s, l) => s + (l.wasPrice && l.wasPrice > l.price ? (l.wasPrice - l.price) * l.qty : 0), 0);
  const shippingFee = priced.length ? deliveryFee(method) : 0;
  const gstAmount = Math.round((subtotal + shippingFee) * GST_RATE);
  return { subtotal, discount, shippingFee, gstAmount, total: subtotal + shippingFee + gstAmount };
}

export const ORDER_STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];
export const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED", "COD", "AWAITING_TRANSFER"];
export const QUOTE_STATUSES = ["NEW", "IN_REVIEW", "QUOTED", "ACCEPTED", "CLOSED", "REJECTED"];
export const TICKET_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];
export const label = (s) => String(s || "").replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
