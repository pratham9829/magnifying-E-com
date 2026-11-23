import Link from "next/link";
import StatusPill from "@/components/StatusPill";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { rupee } from "@/lib/pricing";

export default async function OrdersPage() {
  const user = await requireUser("/account/orders");
  const orders = await prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { _count: { select: { items: true } } } });
  return (
    <>
      <h1 style={{ fontSize: 26 }}>My orders</h1>
      <p className="muted">Track shipments, download invoices, reorder or request a cancellation.</p>
      {orders.length ? (
        <div className="table-wrap" style={{ marginTop: 16 }}>
          <table className="table">
            <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Status</th><th>Payment</th><th style={{ textAlign: "right" }}>Total</th><th></th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/order/${o.number}`} className="mono">{o.number}</Link></td>
                  <td>{o.createdAt.toLocaleDateString("en-IN")}</td>
                  <td>{o._count.items}</td>
                  <td><StatusPill status={o.status} />{o.cancelRequested && o.status !== "CANCELLED" && <div className="muted" style={{ fontSize: 12 }}>Cancel requested</div>}</td>
                  <td><StatusPill status={o.paymentStatus} /></td>
                  <td style={{ textAlign: "right", fontWeight: 700 }}>{rupee(o.total)}</td>
                  <td><Link href={`/order/${o.number}/invoice`}>Invoice</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty" style={{ marginTop: 16 }}><h3>No orders yet</h3><Link href="/categories" className="btn btn-primary">Start shopping</Link></div>
      )}
    </>
  );
}
