import StatusPill from "@/components/StatusPill";
import { prisma } from "@/lib/db";
import { reviewDealer } from "@/app/actions/admin";

export const metadata = { title: "Dealer approvals" };

export default async function AdminDealers() {
  const [pending, decided] = await Promise.all([
    prisma.user.findMany({ where: { dealerStatus: "PENDING" }, orderBy: { updatedAt: "asc" } }),
    prisma.user.findMany({ where: { dealerStatus: { in: ["APPROVED", "REJECTED"] } }, orderBy: { updatedAt: "desc" }, take: 50 }),
  ]);
  return (
    <>
      <h1>Dealer approvals</h1>
      <p className="muted" style={{ marginTop: -6 }}>Verify the GSTIN on the GST portal before approving. Approved dealers see dealer prices and bulk ordering; prices stay hidden from everyone else.</p>
      {pending.length ? pending.map((u) => (
        <div key={u.id} className="panel" style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div>
              <h3 style={{ margin: 0 }}>{u.businessName}</h3>
              <p style={{ margin: "4px 0 0", fontSize: 14 }}>GSTIN <b className="mono">{u.gstin}</b> · {u.businessType} · {u.city}<br />{u.name} · {u.email} · {u.phone}</p>
              {u.dealerNote && <p className="muted" style={{ fontSize: 14, margin: "6px 0 0" }}>“{u.dealerNote}”</p>}
            </div>
            <a className="btn btn-outline btn-sm" href="https://services.gst.gov.in/services/searchtp" target="_blank" rel="noopener">Verify GSTIN ↗</a>
          </div>
          <form action={reviewDealer} className="form-row" style={{ marginTop: 14, alignItems: "end" }}>
            <input type="hidden" name="id" value={u.id} />
            <div className="field"><label>Note to applicant (optional)</label><input name="note" placeholder="Shown on rejection / stored on approval" /></div>
            <div style={{ display: "flex", gap: 8 }}>
              <button name="decision" value="approve" className="btn btn-primary">Approve</button>
              <button name="decision" value="reject" className="btn btn-danger">Reject</button>
            </div>
          </form>
        </div>
      )) : <div className="empty"><h3>No pending applications</h3></div>}

      <h2 style={{ fontSize: 18, marginTop: 28 }}>Recently decided</h2>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Business</th><th>GSTIN</th><th>Contact</th><th>Status</th></tr></thead>
          <tbody>{decided.map((u) => <tr key={u.id}><td>{u.businessName}</td><td className="mono">{u.gstin}</td><td style={{ fontSize: 13 }}>{u.email}</td><td><StatusPill status={u.dealerStatus} /></td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}
