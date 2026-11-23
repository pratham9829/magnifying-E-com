import Link from "next/link";
import PageHead from "./PageHead";

export default function Policy({ eyebrow, title, updated, sections, crumb }) {
  return (
    <>
      <PageHead crumbs={[{ label: crumb || eyebrow }]} eyebrow={eyebrow} title={title}>
        Last updated · {updated}
      </PageHead>
      <section className="section">
        <div className="wrap side-col">
          <article className="prose">
            {sections.map((s, i) => (
              <div key={s.h}>
                <h2><span className="n">{String(i + 1).padStart(2, "0")}</span>{s.h}</h2>
                {s.p && s.p.map((t, j) => <p key={j}>{t}</p>)}
                {s.ul && <ul>{s.ul.map((t, j) => <li key={j}>{t}</li>)}</ul>}
              </div>
            ))}
          </article>
          <aside className="panel" style={{ position: "sticky", top: 140 }}>
            <h3>Policies</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
              <li><Link href="/shipping-policy">Shipping &amp; delivery</Link></li>
              <li><Link href="/returns-policy">Returns, refunds &amp; warranty</Link></li>
              <li><Link href="/terms">Terms &amp; conditions</Link></li>
              <li><Link href="/privacy">Privacy policy</Link></li>
            </ul>
            <hr style={{ border: 0, borderTop: "1px solid var(--line)", margin: "16px 0" }} />
            <p className="muted" style={{ fontSize: 14, margin: 0 }}>Questions? <Link href="/contact" style={{ color: "var(--brand)", fontWeight: 700 }}>Contact the desk</Link></p>
          </aside>
        </div>
      </section>
    </>
  );
}
