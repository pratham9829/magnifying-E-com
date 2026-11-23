import Link from "next/link";
import StatusPill from "@/components/StatusPill";
import { prisma } from "@/lib/db";
import { rupee, ORDER_STATUSES, PAYMENT_STATUSES, label } from "@/lib/pricing";

export const metadata = { title: "Orders" };

export default async function AdminOrders({ searchParams }) {
  const sp = await searchParams;
  const status = ORDER_STATUSES.includes(sp?.status) ? sp.status : "";
  const pay = PAYMENT_STATUSES.includes(sp?.pay) ? sp.pay : "";
  const q = String(sp?.q || "").trim();
  const where = {
    ...(status ? { status } : {}),
    ...(pay ? { paymentStatus: pay } : {}),
    ...(sp?.cancel ? { cancelRequested: true } : {}),
    ...(q ? { OR: [{ number: { contains: q.toUpperCase() } }, { email: { contains: q.toLowerCase() } }, { phone: { contains: q } }] } : {}),
  };
  const orders = await prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 200, include: { _count: { select: { items: true } } } });
  return (
    <>
      <h1>Orders</h1>
      <form className="toolbar" method="get">
        <input name="q" defaultValue={q} placeholder="Order no., email or phone" style={{ flex: 1, minWidth: 180, padding: "8px 12px", border: "1px solid var(--line-2)", borderRadius: 8 }} />
        <select name="status" defaultValue={status}><option value="">All statuses</option>{ORDER_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>
        <select name="pay" defaultValue={pay}><option value="">All payments</option>{PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>
        <label className="check" style={{ fontSize: 13 }}><input type="checkbox" name="cancel" value="1" defaultChecked={!!sp?.cancel} /> Cancel requested</label>
        <button className="btn btn-dark btn-sm">Filter</button>
      </form>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Status</th><th>Payment</th><th style={{ textAlign: "right" }}>Total</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/admin/orders/${o.id}`} className="mono">{o.number}</Link>{o.cancelRequested && o.status !== "CANCELLED" && <div><span className="pill err">Cancel requested</span></div>}</td>
                <td style={{ fontSize: 13 }}>{o.createdAt.toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}</td>
                <td style={{ fontSize: 13 }}>{o.businessName || o.email}<div className="muted">{o.phone}</div></td>
                <td>{o._count.items}</td>
                <td><StatusPill status={o.status} /></td>
                <td><StatusPill status={o.paymentStatus} /><div className="muted" style={{ fontSize: 12 }}>{label(o.paymentMethod)}</div></td>
                <td style={{ textAlign: "right", fontWeight: 700 }}>{rupee(o.total)}</td>
              </tr>
            ))}
            {!orders.length && <tr><td colSpan={7} className="muted">No orders match.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
