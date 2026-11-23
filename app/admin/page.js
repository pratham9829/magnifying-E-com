import Link from "next/link";
import Icon from "@/components/Icon";
import StatusPill from "@/components/StatusPill";
import { prisma } from "@/lib/db";
import { rupee } from "@/lib/pricing";
import RevenueChart from "./RevenueChart";

export const metadata = { title: "Dashboard" };

const REVENUE_WHERE = { status: { not: "CANCELLED" }, OR: [{ paymentStatus: "PAID" }, { paymentStatus: "COD" }] };

export default async function AdminDashboard() {
  const since = new Date(Date.now() - 13 * 86400_000);
  since.setHours(0, 0, 0, 0);
  const [sales, orderCount, customers, dealers, pending, products, lowStock, recent, windowOrders, newQuotes, openTickets] = await Promise.all([
    prisma.order.aggregate({ where: REVENUE_WHERE, _sum: { total: true } }),
    prisma.order.count(),
    prisma.user.count({ where: { role: { not: "ADMIN" } } }),
    prisma.user.count({ where: { role: "DEALER", dealerStatus: "APPROVED" } }),
    prisma.order.count({ where: { status: { in: ["PENDING", "CONFIRMED", "PROCESSING"] } } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.findMany({ where: { isActive: true, stock: { lte: 5 } }, orderBy: { stock: "asc" }, take: 8, include: { brand: true } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.order.findMany({ where: { ...REVENUE_WHERE, createdAt: { gte: since } }, select: { total: true, createdAt: true } }),
    prisma.quotation.count({ where: { status: "NEW" } }),
    prisma.enquiry.count({ where: { status: "OPEN" } }),
  ]);
  const lowCount = await prisma.product.count({ where: { isActive: true, stock: { lte: 5 } } });

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(since.getTime() + i * 86400_000);
    const key = d.toISOString().slice(0, 10);
    const inDay = windowOrders.filter((o) => o.createdAt.toISOString().slice(0, 10) === key);
    return { key, label: d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }), short: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }), revenue: inDay.reduce((s, o) => s + o.total, 0), orders: inDay.length };
  });
  const windowRevenue = days.reduce((s, d) => s + d.revenue, 0);

  return (
    <>
      <h1>Dashboard</h1>
      <p className="muted" style={{ marginTop: -6 }}>Revenue counts paid and cash-on-delivery orders that aren’t cancelled. Amounts include GST.</p>
      <div className="stat-grid" style={{ margin: "18px 0" }}>
        <div className="stat-card"><span>Total sales</span><b>{rupee(sales._sum.total || 0)}</b><small>{rupee(windowRevenue)} in the last 14 days</small></div>
        <Link href="/admin/orders" className="stat-card"><span>Total orders</span><b>{orderCount}</b><small>{pending} pending / in progress</small></Link>
        <Link href="/admin/customers" className="stat-card"><span>Customers</span><b>{customers}</b><small>{dealers} approved dealers</small></Link>
        <Link href="/admin/products" className="stat-card"><span>Active products</span><b>{products}</b><small>{lowCount} low on stock (≤ 5)</small></Link>
      </div>

      <div className="two-col" style={{ gridTemplateColumns: "1.5fr 1fr" }}>
        <div className="panel"><RevenueChart days={days} /></div>
        <div className="panel">
          <h2 style={{ fontSize: 18 }}>Needs attention</h2>
          <div style={{ display: "grid", gap: 10 }}>
            <Link href="/admin/orders?status=PENDING" className="desk" style={{ flexDirection: "row", justifyContent: "space-between" }}><span>Pending orders</span><b>{pending}</b></Link>
            <Link href="/admin/quotations?status=NEW" className="desk" style={{ flexDirection: "row", justifyContent: "space-between" }}><span>New quotation requests</span><b>{newQuotes}</b></Link>
            <Link href="/admin/enquiries?status=OPEN" className="desk" style={{ flexDirection: "row", justifyContent: "space-between" }}><span>Open enquiries &amp; tickets</span><b>{openTickets}</b></Link>
            <Link href="/admin/dealers" className="desk" style={{ flexDirection: "row", justifyContent: "space-between" }}><span>Dealer approvals</span><b>{await prisma.user.count({ where: { dealerStatus: "PENDING" } })}</b></Link>
          </div>
        </div>
      </div>

      <div className="two-col" style={{ marginTop: 24 }}>
        <div>
          <div className="sec-head" style={{ marginBottom: 10 }}><h2 style={{ fontSize: 18, margin: 0 }}>Recent orders</h2><Link href="/admin/orders" className="link-arrow">All orders <Icon name="arrow" size={14} /></Link></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Order</th><th>Status</th><th>Payment</th><th style={{ textAlign: "right" }}>Total</th></tr></thead>
              <tbody>
                {recent.map((o) => <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`} className="mono">{o.number}</Link></td><td><StatusPill status={o.status} /></td><td><StatusPill status={o.paymentStatus} /></td><td style={{ textAlign: "right" }}>{rupee(o.total)}</td></tr>)}
                {!recent.length && <tr><td colSpan={4} className="muted">No orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <div className="sec-head" style={{ marginBottom: 10 }}><h2 style={{ fontSize: 18, margin: 0 }}>Low-stock products</h2><Link href="/admin/products?filter=low" className="link-arrow">Manage stock <Icon name="arrow" size={14} /></Link></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Product</th><th style={{ textAlign: "right" }}>Stock</th></tr></thead>
              <tbody>
                {lowStock.map((p) => <tr key={p.id}><td><Link href={`/admin/products/${p.id}`}>{p.name}</Link><div className="muted mono" style={{ fontSize: 12 }}>{p.brand.name} · {p.sku}</div></td><td style={{ textAlign: "right" }}><span className={`stock ${p.stock ? "low" : "out"}`}>{p.stock}</span></td></tr>)}
                {!lowStock.length && <tr><td colSpan={2} className="muted">All products are well stocked.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
