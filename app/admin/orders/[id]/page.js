import Link from "next/link";
import { notFound } from "next/navigation";
import StatusPill from "@/components/StatusPill";
import { prisma, parseJSON } from "@/lib/db";
import { rupee, label, DELIVERY_METHODS } from "@/lib/pricing";
import OrderUpdateForm from "./OrderUpdateForm";

export const metadata = { title: "Order" };

export default async function AdminOrder({ params }) {
  const { id } = await params;
  const o = await prisma.order.findUnique({ where: { id }, include: { items: true, events: { orderBy: { createdAt: "desc" } }, user: true } });
  if (!o) notFound();
  const bill = parseJSON(o.billing, {}), ship = parseJSON(o.shipping, {});
  return (
    <>
      <nav className="crumbs"><Link href="/admin/orders">Orders</Link><span>/</span><span>{o.number}</span></nav>
      <div className="sec-head" style={{ marginBottom: 14 }}>
        <div><h1 style={{ margin: 0 }} className="mono">{o.number}</h1><p className="muted" style={{ margin: "4px 0 0" }}>{o.createdAt.toLocaleString("en-IN")} · {label(o.paymentMethod)}{o.razorpayPaymentId ? ` · ${o.razorpayPaymentId}` : ""}</p></div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><StatusPill status={o.status} /><StatusPill status={o.paymentStatus} /><Link href={`/order/${o.number}/invoice`} className="btn btn-outline btn-sm" target="_blank">Invoice</Link></div>
      </div>
      {o.cancelRequested && o.status !== "CANCELLED" && <div className="notice notice-err" style={{ marginBottom: 14 }}><b>Customer requested cancellation:</b> {o.cancelReason}</div>}
      <div className="two-col" style={{ gridTemplateColumns: "1.3fr 1fr" }}>
        <div style={{ display: "grid", gap: 18 }}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Item</th><th>SKU</th><th>Qty</th><th style={{ textAlign: "right" }}>Price</th><th style={{ textAlign: "right" }}>Total</th></tr></thead>
              <tbody>
                {o.items.map((i) => <tr key={i.id}><td>{i.name}</td><td className="mono">{i.sku}</td><td>{i.qty}</td><td style={{ textAlign: "right" }}>{rupee(i.price)}</td><td style={{ textAlign: "right" }}>{rupee(i.price * i.qty)}</td></tr>)}
                <tr><td colSpan={4} style={{ textAlign: "right" }}>Subtotal</td><td style={{ textAlign: "right" }}>{rupee(o.subtotal)}</td></tr>
                <tr><td colSpan={4} style={{ textAlign: "right" }}>Delivery ({DELIVERY_METHODS.find((m) => m.id === o.deliveryMethod)?.id})</td><td style={{ textAlign: "right" }}>{rupee(o.shippingFee)}</td></tr>
                <tr><td colSpan={4} style={{ textAlign: "right" }}>GST</td><td style={{ textAlign: "right" }}>{rupee(o.gstAmount)}</td></tr>
                <tr><td colSpan={4} style={{ textAlign: "right" }}><b>Total</b></td><td style={{ textAlign: "right" }}><b>{rupee(o.total)}</b></td></tr>
              </tbody>
            </table>
          </div>
          <div className="grid grid-2">
            <div className="panel" style={{ fontSize: 14 }}><b>Customer</b><p style={{ margin: "6px 0 0" }}>{o.user ? <>{o.user.name} ({label(o.user.role)})<br /></> : "Guest checkout\n"}{o.email}<br />{o.phone}{o.businessName && <><br />{o.businessName}</>}{o.gstin && <><br />GSTIN {o.gstin}</>}</p></div>
            <div className="panel" style={{ fontSize: 14 }}><b>Ship to</b><p style={{ margin: "6px 0 0" }}>{ship.name} · {ship.phone}<br />{ship.line1}{ship.line2 ? `, ${ship.line2}` : ""}<br />{ship.city}, {ship.state} {ship.pincode}</p><b>Bill to</b><p style={{ margin: "6px 0 0" }}>{bill.name}, {bill.city} {bill.pincode}</p></div>
          </div>
          {o.notes && <div className="notice notice-info"><b>Customer note:</b> {o.notes}</div>}
          <div className="panel">
            <h2 style={{ fontSize: 17 }}>Timeline</h2>
            <div className="timeline">{o.events.map((e) => <div className="tl" key={e.id}><b>{label(e.status)}</b> <span className="muted" style={{ fontSize: 13 }}>· {e.createdAt.toLocaleString("en-IN")}</span>{e.note && <div style={{ fontSize: 14 }}>{e.note}</div>}</div>)}</div>
          </div>
        </div>
        <div className="panel" style={{ alignSelf: "start" }}>
          <h2 style={{ fontSize: 17 }}>Update order</h2>
          <OrderUpdateForm order={{ id: o.id, status: o.status, paymentStatus: o.paymentStatus, courier: o.courier, trackingNumber: o.trackingNumber, eta: o.estimatedDelivery ? o.estimatedDelivery.toISOString().slice(0, 10) : "" }} />
        </div>
      </div>
    </>
  );
}
