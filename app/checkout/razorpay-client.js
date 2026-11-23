"use client";

// Loads Razorpay Checkout on demand and opens it for a server-created order.
// Success is reported to our server, which verifies the signature before marking the order paid.
let loader;
const loadScript = () =>
  (loader ||= new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = resolve;
    s.onerror = () => { loader = null; reject(new Error("Could not load the payment window")); };
    document.body.appendChild(s);
  }));

export async function openRazorpay(cfg, { onSuccess, onDismiss, onError }) {
  try {
    await loadScript();
  } catch (e) {
    return onError(e.message);
  }
  const rzp = new window.Razorpay({
    key: cfg.key,
    order_id: cfg.orderId,
    amount: cfg.amount,
    currency: cfg.currency,
    name: cfg.name,
    description: "IT hardware order",
    prefill: { name: cfg.customer, email: cfg.email, contact: cfg.contact },
    theme: { color: "#2563eb" },
    handler: async (resp) => {
      const r = await fetch("/api/payments/razorpay/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(resp) }).catch(() => null);
      if (r?.ok) onSuccess();
      else onError("We could not verify the payment. If money was debited, it will be reconciled automatically — contact the billing desk with your order number.");
    },
    modal: { ondismiss: onDismiss },
  });
  rzp.on("payment.failed", (resp) => onError(resp?.error?.description || "Payment failed"));
  rzp.open();
}
