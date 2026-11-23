import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import StatusPill from "@/components/StatusPill";
import ProductImage from "@/components/ProductImage";
import { getAccessibleOrder } from "@/lib/order-access";
import { parseJSON } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { rupee, label, DELIVERY_METHODS, ORDER_STATUSES } from "@/lib/pricing";
import { SITE, bankReady } from "@/data/site";
import { ReorderButton, PayNowButton, CancelForm } from "./OrderActions";

export const metadata = { title: "Order details", robots: { index: false } };

const FLOW = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];

export default async function OrderPage({ params, searchParams }) {
  const { number } = await params;
  const sp = await searchParams;
  const order = await getAccessibleOrder(number);
  if (!order) notFound();
  const user = await getCurrentUser();
  const ship = parseJSON(order.shipping, {});
  const bill = parseJSON(order.billing, {});
  const stepIdx = FLOW.indexOf(order.status);
  const fresh = Date.now() - order.createdAt.getTime() < 15 * 60_000;
  const unpaidOnline = order.paymentMethod === "RAZORPAY" && ["PENDING", "FAILED"].includes(order.paymentStatus) && order.status !== "CANCELLED";

  return (
    <section className="section-sm">
      <div className="wrap">
        <nav className="crumbs"><Link href="/">Home</Link><span>/</span>{user ? <><Link href="/account/orders">My orders</Link><span>/</span></> : null}<span>{order.number}</span></nav>

        {sp?.paid && order.paymentStatus === "PAID" && <div className="notice notice-ok" style={{ marginBottom: 16 }}><b>Payment received.</b> Your order is confirmed — a confirmation has been sent to {order.email}.</div>}
        {sp?.payerr && <div className="notice notice-err" style={{ marginBottom: 16 }}>{String(sp.payerr).slice(0, 240)}</div>}
        {fresh && !sp?.paid && !sp?.payerr && <div className="notice notice-ok" style={{ marginBottom: 16 }}><b>Thank you — order {order.number} has been placed.</b> A confirmation has been sent to {order.email}.</div>}

        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "end", marginBottom: 20 }}>
          <div>
            <span className="eyebrow">Order</span>
            <h1 style={{ fontSize: 28, margin: 0 }} className="mono">{order.number}</h1>
            <p className="muted" style={{ margin: "4px 0 0" }}>Placed {order.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <StatusPill status={order.status} /> <StatusPill status={order.paymentStatus} />
            <Link href={`/order/${order.number}/invoice`} className="btn btn-outline btn-sm"><Icon name="receipt" size={15} /> {order.paymentStatus === "PAID" || order.status === "DELIVERED" ? "Tax invoice" : "Proforma invoice"}</Link>
            <ReorderButton items={order.items.map((i) => ({ slug: i.product?.isActive ? i.product.slug : null, qty: i.qty }))} />
          </div>
        </div>

        {unpaidOnline && (
          <div className="panel" style={{ marginBottom: 20, borderColor: "#fde68a", background: "#fffbeb", display: "flex", gap: 16, justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
            <div><b>Payment pending.</b> <span className="muted">Complete payment to confirm your order, or pay by bank transfer and share the UTR.</span></div>
            <PayNowButton number={order.number} />
          </div>
        )}
        {order.paymentStatus === "AWAITING_TRANSFER" && order.status !== "CANCELLED" && (
          <div className="panel" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 17 }}>Complete your bank transfer</h3>
            <p className="muted" style={{ marginTop: 0 }}>Transfer <b style={{ color: "var(--ink)" }}>{rupee(order.total)}</b> with reference <b className="mono" style={{ color: "var(--ink)" }}>{order.number}</b>, then share the UTR with our accounts desk ({SITE.accountsPhone.label} · {SITE.accountsEmail}). We dispatch once the payment reflects.</p>
            {bankReady() ? <div className="kv"><div><span>Beneficiary</span><b>{SITE.bank.beneficiary}</b></div><div><span>Account no.</span><b className="mono">{SITE.bank.account}</b></div><div><span>IFSC</span><b className="mono">{SITE.bank.ifsc}</b></div></div> : <p style={{ margin: 0 }}>Call accounts on <a href={`tel:${SITE.accountsPhone.tel}`} style={{ color: "var(--brand)", fontWeight: 700 }}>{SITE.accountsPhone.label}</a> or email <a href={`mailto:${SITE.accountsEmail}`} style={{ color: "var(--brand)", fontWeight: 700 }}>{SITE.accountsEmail}</a> for our bank account details.</p>}
          </div>
        )}

        <div className="cart">
          <div style={{ display: "grid", gap: 20 }}>
            {order.status !== "CANCELLED" && (
              <div className="panel">
                <h3 style={{ fontSize: 17 }}>Shipment progress</h3>
                <ol className="steps" style={{ listStyle: "none", padding: 0, margin: "14px 0 6px" }}>
                  {FLOW.map((s, i) => <li key={s} className={`step${i < stepIdx ? " done" : i === stepIdx ? " on" : ""}`}><i>{i < stepIdx ? "✓" : i + 1}</i><span>{label(s)}</span></li>)}
                </ol>
                <div className="kv">
                  <div><span>Delivery</span><b>{DELIVERY_METHODS.find((m) => m.id === order.deliveryMethod)?.label.split(" — ")[0]}</b></div>
                  <div><span>Estimated</span><b>{order.estimatedDelivery ? order.estimatedDelivery.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}</b></div>
                  <div><span>Tracking</span><b>{order.trackingNumber ? `${order.courier || "Courier"} · ${order.trackingNumber}` : "Shared on dispatch"}</b></div>
                </div>
              </div>
            )}
            <div className="panel" style={{ padding: 0 }}>
              {order.items.map((i) => {
                const img = parseJSON(i.product?.images)[0];
                return (
                  <div className="cart-line" key={i.id}>
                    <span className="thumb"><ProductImage product={{ name: i.name, brand: "", sku: i.sku, img }} /></span>
                    <div>{i.product?.isActive ? <Link href={`/product/${i.product.slug}`} style={{ fontWeight: 600, color: "var(--ink)" }}>{i.name}</Link> : <b>{i.name}</b>}<div className="muted" style={{ fontSize: 13 }}>SKU {i.sku} · {i.qty} × {rupee(i.price)}</div></div>
                    <b>{rupee(i.qty * i.price)}</b>
                  </div>
                );
              })}
            </div>
            <div className="panel">
              <h3 style={{ fontSize: 17 }}>Order history</h3>
              <div className="timeline">
                {order.events.map((e) => (
                  <div className="tl" key={e.id}><b>{label(e.status)}</b> <span className="muted" style={{ fontSize: 13 }}>· {e.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>{e.note && <div style={{ fontSize: 14 }}>{e.note}</div>}</div>
                ))}
              </div>
              {["PENDING", "CONFIRMED", "PROCESSING"].includes(order.status) && (order.cancelRequested ? <div className="notice notice-warn">Cancellation requested — awaiting confirmation from the desk.</div> : <CancelForm number={order.number} />)}
            </div>
          </div>

          <aside style={{ display: "grid", gap: 16 }} className="sticky-side">
            <div className="panel">
              <h3>Payment summary</h3>
              <div className="summary-row"><span>Subtotal</span><span>{rupee(order.subtotal)}</span></div>
              {order.discount > 0 && <div className="summary-row"><span>Discount included</span><span className="neg">− {rupee(order.discount)}</span></div>}
              <div className="summary-row"><span>Delivery</span><span>{order.shippingFee ? rupee(order.shippingFee) : "Free"}</span></div>
              <div className="summary-row"><span>GST (18%)</span><span>{rupee(order.gstAmount)}</span></div>
              <div className="summary-row total"><span>Total</span><span>{rupee(order.total)}</span></div>
              <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>Method: {label(order.paymentMethod === "RAZORPAY" ? "Online (Razorpay)" : order.paymentMethod)}</p>
            </div>
            <div className="panel" style={{ fontSize: 14 }}>
              <b>Shipping to</b>
              <p style={{ margin: "6px 0 12px" }}>{ship.name} · {ship.phone}<br />{ship.line1}{ship.line2 ? `, ${ship.line2}` : ""}<br />{ship.city}, {ship.state} {ship.pincode}</p>
              <b>Billing</b>
              <p style={{ margin: "6px 0 0" }}>{order.businessName || bill.name}{order.gstin && <><br />GSTIN {order.gstin}</>}<br />{bill.city}, {bill.state}</p>
            </div>
            <div className="panel" style={{ fontSize: 14 }}>
              <b>Need help with this order?</b>
              <p className="muted" style={{ margin: "6px 0 10px" }}>Quote your order number to the dispatch desk.</p>
              <a className="btn btn-outline btn-sm" href="tel:+917374006439"><Icon name="telephone" size={15} /> Logistics desk</a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
