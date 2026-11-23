import Link from "next/link";
import StatusPill from "@/components/StatusPill";
import { prisma } from "@/lib/db";
import { rupee, label } from "@/lib/pricing";
import { reviewDealer } from "@/app/actions/admin";

export const metadata = { title: "Customers" };

export default async function AdminCustomers({ searchParams }) {
  const sp = await searchParams;
  const q = String(sp?.q || "").trim().toLowerCase();
  const role = ["CUSTOMER", "DEALER", "ADMIN"].includes(sp?.role) ? sp.role : "";
  const users = await prisma.user.findMany({
    where: { ...(role ? { role } : {}), ...(q ? { OR: [{ email: { contains: q } }, { name: { contains: q } }, { businessName: { contains: q } }, { phone: { contains: q } }] } : {}) },
    orderBy: { createdAt: "desc" },
    take: 300,
    include: { _count: { select: { orders: true, quotations: true } } },
  });
  const spend = await prisma.order.groupBy({ by: ["userId"], where: { status: { not: "CANCELLED" }, userId: { in: users.map((u) => u.id) } }, _sum: { total: true } });
  const spendOf = Object.fromEntries(spend.map((s) => [s.userId, s._sum.total]));
  return (
    <>
      <h1>Customers</h1>
      <form className="toolbar" method="get">
        <input name="q" defaultValue={q} placeholder="Name, email, phone or business" style={{ flex: 1, minWidth: 180, padding: "8px 12px", border: "1px solid var(--line-2)", borderRadius: 8 }} />
        <select name="role" defaultValue={role}><option value="">All roles</option><option value="CUSTOMER">Customers</option><option value="DEALER">Dealers</option><option value="ADMIN">Admins</option></select>
        <button className="btn btn-dark btn-sm">Filter</button>
      </form>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Name</th><th>Contact</th><th>Role</th><th>Orders</th><th>Spend</th><th>Joined</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}{u.businessName && <div className="muted" style={{ fontSize: 12.5 }}>{u.businessName}{u.gstin ? ` · ${u.gstin}` : ""}</div>}</td>
                <td style={{ fontSize: 13 }}>{u.email}<div className="muted">{u.phone}</div></td>
                <td><span className="pill">{label(u.role)}</span>{u.dealerStatus !== "NONE" && <div style={{ marginTop: 4 }}><StatusPill status={u.dealerStatus} /></div>}</td>
                <td>{u._count.orders} <span className="muted" style={{ fontSize: 12 }}>· {u._count.quotations} RFQ</span></td>
                <td>{rupee(spendOf[u.id] || 0)}</td>
                <td style={{ fontSize: 13 }}>{u.createdAt.toLocaleDateString("en-IN")}</td>
                <td>{u.role === "DEALER" && <form action={reviewDealer}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="decision" value="revoke" /><button className="linkbtn danger">Revoke dealer</button></form>}{u.dealerStatus === "PENDING" && <Link href="/admin/dealers">Review</Link>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
