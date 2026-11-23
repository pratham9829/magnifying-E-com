import Link from "next/link";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export function Breadcrumbs({ crumbs = [] }) {
  const all = [{ label: "Home", href: "/" }, ...crumbs];
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, ...(c.href ? { item: siteUrl + c.href } : {}) })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <nav className="crumbs" aria-label="Breadcrumb">
        {all.map((c, i) => (
          <span key={c.label + i} style={{ display: "contents" }}>
            {i > 0 && <span aria-hidden="true">/</span>}
            {c.href && i < all.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span aria-current={i === all.length - 1 ? "page" : undefined}>{c.label}</span>}
          </span>
        ))}
      </nav>
    </>
  );
}

export default function PageHead({ crumbs = [], eyebrow, title, children, actions }) {
  return (
    <section className="page-head">
      <div className="wrap">
        <Breadcrumbs crumbs={crumbs} />
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "end", flexWrap: "wrap" }}>
          <div>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h1 style={{ fontSize: "clamp(26px, 3.2vw, 38px)" }}>{title}</h1>
            {children && <p>{children}</p>}
          </div>
          {actions}
        </div>
      </div>
    </section>
  );
}
