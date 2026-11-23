import StatusPill from "@/components/StatusPill";
import { prisma } from "@/lib/db";
import { TICKET_STATUSES, label } from "@/lib/pricing";
import { updateEnquiry } from "@/app/actions/admin";

export const metadata = { title: "Enquiries & tickets" };

export default async function AdminEnquiries({ searchParams }) {
  const sp = await searchParams;
  const status = TICKET_STATUSES.includes(sp?.status) ? sp.status : "";
  const type = ["CONTACT", "TICKET", "RMA"].includes(sp?.type) ? sp.type : "";
  const [items, subs] = await Promise.all([
    prisma.enquiry.findMany({ where: { ...(status ? { status } : {}), ...(type ? { type } : {}) }, orderBy: { createdAt: "desc" }, take: 150 }),
    prisma.newsletterSubscriber.count(),
  ]);
  return (
    <>
      <h1>Enquiries, tickets &amp; RMA</h1>
      <form className="toolbar" method="get">
        <select name="type" defaultValue={type}><option value="">All types</option><option value="CONTACT">Contact</option><option value="TICKET">Support ticket</option><option value="RMA">RMA</option></select>
        <select name="status" defaultValue={status}><option value="">All statuses</option>{TICKET_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>
        <button className="btn btn-dark btn-sm">Filter</button>
        <span className="muted" style={{ fontSize: 13 }}>{subs} newsletter subscribers</span>
      </form>
      {items.map((e) => (
        <details key={e.id} className="panel" style={{ marginBottom: 12 }}>
          <summary style={{ cursor: "pointer", listStyle: "none", display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <span><b className="mono">{e.number}</b> · {label(e.type)} · {e.topic} <span className="muted" style={{ fontSize: 13 }}>· {e.name} · {e.createdAt.toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}</span></span>
            <StatusPill status={e.status} />
          </summary>
          <div className="two-col" style={{ marginTop: 14 }}>
            <div style={{ fontSize: 14 }}>
              <p style={{ margin: "0 0 8px" }}>{e.mobile}{e.email && ` · ${e.email}`}{e.business && ` · ${e.business}`}{e.orderRef && ` · Ref ${e.orderRef}`}</p>
              <p style={{ whiteSpace: "pre-wrap", background: "var(--bg)", padding: 12, borderRadius: 8 }}>{e.message}</p>
            </div>
            <form action={updateEnquiry} className="form">
              <input type="hidden" name="id" value={e.id} />
              <div className="field"><label>Reply</label><textarea name="reply" rows={4} defaultValue={e.reply || ""} /></div>
              <div className="field"><label>Status</label><select name="status" defaultValue={e.status}>{TICKET_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select></div>
              <label className="check"><input type="checkbox" name="notify" defaultChecked={!!e.email} disabled={!e.email} /> Email the reply</label>
              <button className="btn btn-primary btn-sm">Save</button>
            </form>
          </div>
        </details>
      ))}
      {!items.length && <div className="empty"><h3>Nothing here</h3></div>}
    </>
  );
}
