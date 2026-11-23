import Link from "next/link";
import { redirect } from "next/navigation";
import Icon from "@/components/Icon";
import StatusPill from "@/components/StatusPill";
import { prisma } from "@/lib/db";
import { requireUser, isApprovedDealer } from "@/lib/auth";
import { rupee } from "@/lib/pricing";
import { DESKS, waLink } from "@/data/site";
import BulkOrder from "./BulkOrder";

export const metadata = { title: "Dealer dashboard", robots: { index: false } };

export default async function DealerDashboard({ searchParams }) {
  const user = await requireUser("/dealer");
  const sp = await searchParams;
  if (user.dealerStatus === "NONE" && user.role !== "ADMIN") redirect("/dealer-register");
  const approved = isApprovedDealer(user);
  const [quotes, orders, spend, priced] = await Promise.all([
    prisma.quotation.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.order.aggregate({ where: { userId: user.id, status: { not: "CANCELLED" } }, _sum: { total: true }, _count: true }),
    prisma.product.count({ where: { isActive: true, dealerPrice: { not: null } } }),
  ]);

  return (
    <section className="section-sm">
      <div className="wrap">
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "end", marginBottom: 20 }}>
          <div>
            <span className="eyebrow">Dealer dashboard</span>
            <h1 style={{ fontSize: 30, margin: 0 }}>{user.businessName || user.name}</h1>
            <p className="muted" style={{ margin: "4px 0 0" }}>{user.gstin ? `GSTIN ${user.gstin} · ` : ""}{user.city || ""}</p>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <StatusPill status={user.dealerStatus === "NONE" ? "APPROVED" : user.dealerStatus} />
            <Link href="/account" className="btn btn-outline btn-sm">My account</Link>
          </div>
        </div>

        {sp?.applied && <div className="notice notice-ok" style={{ marginBottom: 16 }}>Application received. The billing desk verifies your GSTIN within one working day — we’ll email you when approved.</div>}
        {user.dealerStatus === "PENDING" && (
          <div className="panel" style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 20 }}>Your application is under review</h2>
            <p className="muted">Until approval you can shop at regular prices and request quotations. Dealer prices appear automatically once approved.</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link href="/quotation" className="btn btn-primary">Request a quotation</Link>
              <a href={waLink("8302885197", `Hi, following up on dealer application for ${user.businessName}`)} className="btn btn-wa" target="_blank" rel="noopener"><Icon name="whatsapp" size={16} /> Billing desk</a>
            </div>
          </div>
        )}
        {user.dealerStatus === "REJECTED" && (
          <div className="notice notice-err" style={{ marginBottom: 24 }}>Your application was not approved.{user.dealerNote ? ` Note: ${user.dealerNote}` : ""} <Link href="/dealer-register" style={{ fontWeight: 700 }}>Update and re-apply</Link></div>
        )}

        <div className="stat-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card"><span>Account</span><b style={{ fontSize: 20 }}>{approved ? "Dealer pricing active" : "Retail pricing"}</b><small>{approved ? `${priced} products with dealer rates` : "Awaiting approval"}</small></div>
          <div className="stat-card"><span>Orders</span><b>{spend._count}</b><small>{rupee(spend._sum.total || 0)} total</small></div>
          <div className="stat-card"><span>Quotations</span><b>{quotes.length}</b><small>Recent requests</small></div>
          <div className="stat-card"><span>Support</span><b style={{ fontSize: 20 }}>Dedicated desks</b><small><Link href="/support" style={{ color: "var(--brand)" }}>Business support</Link></small></div>
        </div>

        <div className="two-col">
          <div className="panel">
            <h2 style={{ fontSize: 20 }}><Icon name="cart" size={20} /> Bulk order by SKU</h2>
            {approved ? <BulkOrder /> : <p className="muted">Bulk ordering unlocks when your dealer account is approved. Meanwhile, <Link href="/quotation" style={{ color: "var(--brand)" }}>upload your list for a quotation</Link>.</p>}
          </div>
          <div style={{ display: "grid", gap: 20 }}>
            <div className="panel">
              <div className="sec-head" style={{ marginBottom: 12 }}><h2 style={{ fontSize: 20, margin: 0 }}>Quotation history</h2><Link href="/quotation" className="btn btn-primary btn-sm">New RFQ</Link></div>
              {quotes.length ? (
                <table className="table"><tbody>
                  {quotes.map((q) => <tr key={q.id}><td className="mono">{q.number}</td><td>{q.createdAt.toLocaleDateString("en-IN")}</td><td>{q.quotedAmount ? rupee(q.quotedAmount) : "—"}</td><td><StatusPill status={q.status} /></td></tr>)}
                </tbody></table>
              ) : <p className="muted">No quotation requests yet.</p>}
              <Link href="/account/quotations" className="link-arrow" style={{ marginTop: 10 }}>Full history &amp; replies <Icon name="arrow" size={14} /></Link>
            </div>
            <div className="panel">
              <h2 style={{ fontSize: 20 }}>Recent orders</h2>
              {orders.length ? (
                <table className="table"><tbody>
                  {orders.map((o) => <tr key={o.id}><td><Link href={`/order/${o.number}`} className="mono">{o.number}</Link></td><td><StatusPill status={o.status} /></td><td style={{ textAlign: "right" }}>{rupee(o.total)}</td></tr>)}
                </tbody></table>
              ) : <p className="muted">No orders yet.</p>}
            </div>
            <div className="panel">
              <h2 style={{ fontSize: 20 }}>Business support</h2>
              <div className="desks">{DESKS.slice(0, 4).map((d) => <a key={d.name} className="desk" href={waLink(d.num)} target="_blank" rel="noopener"><small>{d.name}</small><b>{d.num}</b></a>)}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
