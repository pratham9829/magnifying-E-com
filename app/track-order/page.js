import Link from "next/link";
import PageHead from "@/components/PageHead";
import StatusPill from "@/components/StatusPill";
import { prisma } from "@/lib/db";
import { label } from "@/lib/pricing";

export const metadata = { title: "Track your order", description: "Track a Magnifying ECOM order with your order number and email or mobile.", alternates: { canonical: "/track-order" } };

export default async function TrackOrder({ searchParams }) {
  const sp = await searchParams;
  const number = String(sp?.order || "").trim().toUpperCase().slice(0, 40);
  const contact = String(sp?.contact || "").trim().toLowerCase().slice(0, 80);
  let order = null, notFound = false;
  if (number && contact) {
    const o = await prisma.order.findUnique({ where: { number }, include: { events: { orderBy: { createdAt: "asc" } } } });
    const digits = contact.replace(/\D/g, "");
    if (o && (o.email.toLowerCase() === contact || (digits.length >= 10 && o.phone.endsWith(digits.slice(-10))))) order = o;
    else notFound = true;
  }

  return (
    <>
      <PageHead crumbs={[{ label: "Track order" }]} eyebrow="Order tracking" title="Where is my order?">
        Enter your order number and the email or mobile used at checkout.
      </PageHead>
      <section className="section">
        <div className="wrap two-col">
          <div className="panel">
            <form className="form" method="get">
              <div className="field"><label htmlFor="order">Order number</label><input id="order" name="order" defaultValue={number} placeholder="MS261123-XXXXX" required /></div>
              <div className="field"><label htmlFor="contact">Email or mobile</label><input id="contact" name="contact" defaultValue={contact} required /></div>
              <button className="btn btn-primary">Track order</button>
            </form>
            {notFound && <div className="notice notice-err" style={{ marginTop: 16 }}>We couldn’t find an order with those details. Check the order number in your confirmation email.</div>}
            {order && (
              <div style={{ marginTop: 20 }}>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}><b className="mono">{order.number}</b><StatusPill status={order.status} /><StatusPill status={order.paymentStatus} /></div>
                <div className="kv">
                  <div><span>Estimated delivery</span><b>{order.estimatedDelivery ? order.estimatedDelivery.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}</b></div>
                  <div><span>Courier</span><b>{order.courier || "Shared on dispatch"}</b></div>
                  <div><span>Docket no.</span><b>{order.trackingNumber || "—"}</b></div>
                </div>
                <div className="timeline">
                  {order.events.map((e) => <div className="tl" key={e.id}><b>{label(e.status)}</b> <span className="muted" style={{ fontSize: 13 }}>· {e.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>{e.note && <div style={{ fontSize: 14 }}>{e.note}</div>}</div>)}
                </div>
                <p className="muted" style={{ fontSize: 13 }}>Signed in? See full details, invoices and reorder from <Link href="/account/orders" style={{ color: "var(--brand)" }}>My orders</Link>.</p>
              </div>
            )}
          </div>
          <div>
            <h3>Delivery timelines</h3>
            <table className="specs"><tbody>
              <tr><th>Counter pickup</th><td>Ready in about 2 hours</td></tr>
              <tr><th>Jaipur</th><td>Same day if confirmed before 4 PM</td></tr>
              <tr><th>Rajasthan</th><td>Next working day</td></tr>
              <tr><th>Metros</th><td>2–3 working days</td></tr>
              <tr><th>Rest of India</th><td>3–6 working days</td></tr>
            </tbody></table>
            <p className="muted" style={{ marginTop: 16, fontSize: 14 }}>Report transit damage or short shipment to the dispatch desk (83028 85194) within 48 hours of delivery.</p>
          </div>
        </div>
      </section>
    </>
  );
}
