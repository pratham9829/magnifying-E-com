import Link from "next/link";
import Icon from "@/components/Icon";
import StatusPill from "@/components/StatusPill";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { rupee } from "@/lib/pricing";

export default async function AccountHome() {
  const user = await requireUser("/account");
  const [orders, orderCount, quoteCount, openTickets, addressCount] = await Promise.all([
    prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.order.count({ where: { userId: user.id } }),
    prisma.quotation.count({ where: { userId: user.id } }),
    prisma.enquiry.count({ where: { userId: user.id, status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.address.count({ where: { userId: user.id } }),
  ]);
  return (
    <>
      <h1 style={{ fontSize: 28 }}>Hello, {user.name.split(" ")[0]}</h1>
      <p className="muted">{user.email}{user.businessName ? ` · ${user.businessName}` : ""}</p>
      {user.dealerStatus === "PENDING" && <div className="notice notice-warn" style={{ marginBottom: 18 }}>Your dealer application is under review. You’ll get dealer pricing as soon as it’s approved.</div>}
      {user.dealerStatus === "REJECTED" && <div className="notice notice-err" style={{ marginBottom: 18 }}>Your dealer application was not approved. {user.dealerNote ? `Note from the desk: ${user.dealerNote}` : "Contact the billing desk for details."}</div>}
      <div className="stat-grid" style={{ margin: "18px 0 28px" }}>
        <Link href="/account/orders" className="stat-card"><span>Orders</span><b>{orderCount}</b><small>View &amp; track</small></Link>
        <Link href="/account/quotations" className="stat-card"><span>Quotations</span><b>{quoteCount}</b><small>Requests &amp; replies</small></Link>
        <Link href="/account/tickets" className="stat-card"><span>Open tickets</span><b>{openTickets}</b><small>Support requests</small></Link>
        <Link href="/account/addresses" className="stat-card"><span>Saved addresses</span><b>{addressCount}</b><small>For faster checkout</small></Link>
      </div>
      <div className="sec-head" style={{ marginBottom: 14 }}><h2 style={{ fontSize: 20 }}>Recent orders</h2><Link href="/account/orders" className="link-arrow">All orders <Icon name="arrow" size={14} /></Link></div>
      {orders.length ? (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Payment</th><th style={{ textAlign: "right" }}>Total</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/account/orders/${o.number}`}>{o.number}</Link></td>
                  <td>{o.createdAt.toLocaleDateString("en-IN")}</td>
                  <td><StatusPill status={o.status} /></td>
                  <td><StatusPill status={o.paymentStatus} /></td>
                  <td style={{ textAlign: "right", fontWeight: 700 }}>{rupee(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty"><h3>No orders yet</h3><p className="muted">Your orders will appear here with live status and invoices.</p><Link href="/categories" className="btn btn-primary">Start shopping</Link></div>
      )}
    </>
  );
}
