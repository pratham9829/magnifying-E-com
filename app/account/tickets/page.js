import Link from "next/link";
import StatusPill from "@/components/StatusPill";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { label } from "@/lib/pricing";

export default async function TicketsPage() {
  const user = await requireUser("/account/tickets");
  const tickets = await prisma.enquiry.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return (
    <>
      <div className="sec-head" style={{ marginBottom: 10 }}>
        <div><h1 style={{ fontSize: 26, margin: 0 }}>Support tickets</h1><p className="muted" style={{ margin: "4px 0 0" }}>Enquiries, support tickets and RMA requests you’ve raised while signed in.</p></div>
        <Link href="/support#ticket" className="btn btn-primary btn-sm">New ticket</Link>
      </div>
      {tickets.length ? tickets.map((t) => (
        <div key={t.id} className="panel" style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <span><b className="mono">{t.number}</b> <span className="muted" style={{ fontSize: 13 }}>· {label(t.type)} · {t.topic} · {t.createdAt.toLocaleDateString("en-IN")}</span></span>
            <StatusPill status={t.status} />
          </div>
          <p style={{ fontSize: 14, margin: "10px 0 0", whiteSpace: "pre-wrap" }}>{t.message}</p>
          {t.reply && <div className="notice notice-info" style={{ marginTop: 10, whiteSpace: "pre-wrap" }}><b>Reply from the desk:</b> {t.reply}</div>}
        </div>
      )) : <div className="empty"><h3>No tickets</h3><Link href="/support" className="btn btn-primary">Visit the support centre</Link></div>}
    </>
  );
}
