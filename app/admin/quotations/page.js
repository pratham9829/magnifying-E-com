import StatusPill from "@/components/StatusPill";
import { prisma } from "@/lib/db";
import { rupee, QUOTE_STATUSES, label } from "@/lib/pricing";
import { waLink } from "@/data/site";
import QuoteResponse from "./QuoteResponse";

export const metadata = { title: "Quotations" };

export default async function AdminQuotations({ searchParams }) {
  const sp = await searchParams;
  const status = QUOTE_STATUSES.includes(sp?.status) ? sp.status : "";
  const quotes = await prisma.quotation.findMany({ where: status ? { status } : {}, orderBy: { createdAt: "desc" }, take: 100, include: { user: { select: { role: true, dealerStatus: true } } } });
  return (
    <>
      <h1>Quotation requests</h1>
      <form className="toolbar" method="get">
        <select name="status" defaultValue={status}><option value="">All statuses</option>{QUOTE_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>
        <button className="btn btn-dark btn-sm">Filter</button>
        <span className="muted" style={{ fontSize: 13 }}>{quotes.length} shown</span>
      </form>
      {quotes.map((q) => (
        <details key={q.id} className="panel" style={{ marginBottom: 12 }} open={q.status === "NEW" && quotes.length < 6}>
          <summary style={{ cursor: "pointer", listStyle: "none", display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <span><b className="mono">{q.number}</b> · {q.firm || q.name} <span className="muted" style={{ fontSize: 13 }}>· {q.city} · {q.createdAt.toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}{q.user?.role === "DEALER" ? " · dealer" : ""}</span></span>
            <span style={{ display: "flex", gap: 8, alignItems: "center" }}>{q.quotedAmount ? <b>{rupee(q.quotedAmount)}</b> : null}<StatusPill status={q.status} /></span>
          </summary>
          <div className="two-col" style={{ marginTop: 14 }}>
            <div>
              <p style={{ fontSize: 14, margin: "0 0 8px" }}>{q.name} · <a href={`tel:+91${q.mobile}`}>{q.mobile}</a>{q.email && <> · {q.email}</>}{q.gstin && <> · GSTIN {q.gstin}</>}{q.timeline && <> · needed: {q.timeline}</>}</p>
              <pre style={{ whiteSpace: "pre-wrap", fontFamily: "var(--mono)", fontSize: 13, background: "var(--bg)", padding: 12, borderRadius: 8, maxHeight: 320, overflow: "auto" }}>{q.items}</pre>
              {q.fileName && <p className="muted" style={{ fontSize: 13 }}>Parsed from upload: {q.fileName}</p>}
              <a className="btn btn-wa btn-sm" href={waLink(q.mobile, `Hi ${q.name}, regarding your quotation ${q.number}: `)} target="_blank" rel="noopener">WhatsApp customer</a>
            </div>
            <QuoteResponse q={{ id: q.id, response: q.response, quotedAmount: q.quotedAmount, status: q.status, email: q.email }} />
          </div>
        </details>
      ))}
      {!quotes.length && <div className="empty"><h3>No quotation requests</h3></div>}
    </>
  );
}
