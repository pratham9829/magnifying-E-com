import Link from "next/link";
import StatusPill from "@/components/StatusPill";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { rupee } from "@/lib/pricing";

export default async function QuotationsPage() {
  const user = await requireUser("/account/quotations");
  const quotes = await prisma.quotation.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return (
    <>
      <div className="sec-head" style={{ marginBottom: 10 }}>
        <div><h1 style={{ fontSize: 26, margin: 0 }}>Quotation history</h1><p className="muted" style={{ margin: "4px 0 0" }}>Requests you’ve sent and the desk’s replies.</p></div>
        <Link href="/quotation" className="btn btn-primary btn-sm">New quotation request</Link>
      </div>
      {quotes.length ? quotes.map((q) => (
        <details key={q.id} className="panel" style={{ marginBottom: 12 }}>
          <summary style={{ cursor: "pointer", listStyle: "none", display: "flex", gap: 12, justifyContent: "space-between", flexWrap: "wrap", alignItems: "center" }}>
            <span><b className="mono">{q.number}</b> <span className="muted" style={{ fontSize: 13 }}>· {q.createdAt.toLocaleDateString("en-IN")} · {q.items.split("\n").filter(Boolean).length} lines</span></span>
            <span style={{ display: "flex", gap: 10, alignItems: "center" }}>{q.quotedAmount ? <b>{rupee(q.quotedAmount)}</b> : null}<StatusPill status={q.status} /></span>
          </summary>
          <div className="two-col" style={{ marginTop: 14 }}>
            <div><b style={{ fontSize: 13 }}>Your requirement</b><pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: 14, background: "var(--bg)", padding: 12, borderRadius: 8, margin: "6px 0 0" }}>{q.items}</pre>{q.fileName && <p className="muted" style={{ fontSize: 13 }}>Uploaded: {q.fileName}</p>}</div>
            <div><b style={{ fontSize: 13 }}>Desk response</b>{q.response ? <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: 14, background: "var(--brand-soft)", padding: 12, borderRadius: 8, margin: "6px 0 0" }}>{q.response}</pre> : <p className="muted" style={{ fontSize: 14 }}>Awaiting response — usually within 30 minutes during counter hours.</p>}</div>
          </div>
        </details>
      )) : <div className="empty"><h3>No quotation requests yet</h3><p className="muted">Upload a BOM or list items to get one consolidated GST quotation.</p><Link href="/quotation" className="btn btn-primary">Request a quotation</Link></div>}
    </>
  );
}
