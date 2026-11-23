import Link from "next/link";
import Icon from "@/components/Icon";
import PageHead from "@/components/PageHead";
import { getCategories, getAllProducts } from "@/lib/products";

export const metadata = { title: "All categories", description: "Browse laptops, desktops, servers, networking, printers, CCTV, ACs, displays, components, accessories, software and storage.", alternates: { canonical: "/categories" } };

export default async function Categories() {
  const [cats, all] = await Promise.all([getCategories(), getAllProducts()]);
  return (
    <>
      <PageHead crumbs={[{ label: "Categories" }]} eyebrow="All categories" title="Shop by category">
        Pick a category for the full product list with filters, or jump straight to a product type.
      </PageHead>
      <section className="section">
        <div className="wrap">
          <div className="grid grid-3">
            {cats.map((c) => {
              const subCount = all.filter((p) => p.category === c.slug).reduce((m, p) => ((m[p.sub] = (m[p.sub] || 0) + 1), m), {});
              return (
                <div key={c.slug} className="sol-card">
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <span className="cat-icon"><Icon name={c.icon} size={26} /></span>
                    <div>
                      <h3 style={{ margin: 0 }}><Link href={`/category/${c.slug}`}>{c.name}</Link></h3>
                      <small className="muted">{c.blurb}</small>
                    </div>
                  </div>
                  <ul style={{ listStyle: "none", padding: 0, margin: "8px 0", display: "grid", gap: 6 }}>
                    {c.subs.map((s) => (
                      <li key={s} style={{ display: "flex", justifyContent: "space-between", fontSize: 14, borderBottom: "1px dashed var(--line)", paddingBottom: 6 }}>
                        <Link href={`/category/${c.slug}?sub=${encodeURIComponent(s)}`} style={{ color: "var(--text)" }}>{s}</Link>
                        <span className="muted" style={{ fontSize: 12.5 }}>{subCount[s] || "On request"}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={`/category/${c.slug}`} className="link-arrow" style={{ alignSelf: "flex-start" }}>
                    {c.count ? `View all ${c.count} products` : "Request this range"} <Icon name="arrow" size={14} />
                  </Link>
                </div>
              );
            })}
          </div>
          <div className="empty" style={{ marginTop: 32 }}>
            <h3>Can’t find the part you need?</h3>
            <p className="muted">Our counter stocks far more than the online catalogue.</p>
            <Link href="/quotation" className="btn btn-primary">Send a requirement list</Link>
          </div>
        </div>
      </section>
    </>
  );
}
