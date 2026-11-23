import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="empty" style={{ padding: 60 }}>
          <span className="eyebrow">Error 404</span>
          <h1 style={{ fontSize: 36 }}>This shelf is empty.</h1>
          <p className="muted">The page or product you're looking for isn't in the catalogue. The counter may still stock it.</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/" className="btn btn-dark">Back to home</Link>
            <Link href="/quotation" className="btn btn-primary">Ask the desk</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
