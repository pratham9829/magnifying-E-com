import { notFound } from "next/navigation";
import Link from "next/link";
import Icon from "@/components/Icon";
import ProductGallery from "@/components/ProductGallery";
import { BuyBox } from "@/components/AddToCart";
import { ProductGrid, StockBadge } from "@/components/ProductCard";
import RecentlyViewed, { ViewTracker } from "@/components/RecentlyViewed";
import { Breadcrumbs } from "@/components/PageHead";
import { getProductBySlug, getAllProducts, toCard } from "@/lib/products";
import { getCurrentUser } from "@/lib/auth";
import { hasPrice, rupee, savePct } from "@/lib/pricing";
import { SITE, IMG } from "@/data/site";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const abs = (src) => (src?.startsWith("http") ? src : siteUrl + (IMG(src) || ""));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Product not found" };
  const description = (p.summary || p.overview || `${p.name} by ${p.brand}`).slice(0, 158);
  return {
    title: `${p.name} (${p.sku})`,
    description,
    alternates: { canonical: `/product/${slug}` },
    openGraph: { title: p.name, description, url: `/product/${slug}`, images: p.img ? [{ url: abs(p.img), alt: p.name }] : [] },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const [all, user] = await Promise.all([getAllProducts(), getCurrentUser()]);
  const related = all
    .filter((x) => x.slug !== p.slug && x.category === p.category)
    .sort((a, b) => (b.sub === p.sub) - (a.sub === p.sub) || (b.brand === p.brand) - (a.brand === p.brand))
    .slice(0, 4);
  const priced = hasPrice(p);
  const pct = savePct(p);
  const brandLabel = p.brand.charAt(0) + p.brand.slice(1).toLowerCase();
  const specGroups = p.specs.filter((g) => g.rows?.length);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku,
    mpn: p.sku,
    brand: { "@type": "Brand", name: brandLabel },
    category: p.categoryName,
    image: p.images.map(abs),
    description: p.summary || p.overview,
    ...(priced && !p.isDealerPrice
      ? { offers: { "@type": "Offer", url: `${siteUrl}/product/${p.slug}`, priceCurrency: "INR", price: p.price, availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/BackOrder", seller: { "@type": "Organization", name: SITE.name } } }
      : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ViewTracker product={toCard(p)} />
      <section className="section-sm">
        <div className="wrap">
          <Breadcrumbs crumbs={[{ label: p.categoryName, href: `/category/${p.category}` }, { label: p.sub, href: `/category/${p.category}?sub=${encodeURIComponent(p.sub)}` }, { label: p.name }]} />
          <div className="pdp">
            <ProductGallery
              product={p}
              images={p.images}
              badge={pct > 0 ? <span className="badge badge-save" style={{ top: 16, left: 16 }}>-{pct}%</span> : null}
            />
            <div className="pdp-info">
              <div className="pdp-meta">
                <span>Brand <Link href={`/brand/${p.brandSlug}`}>{brandLabel}</Link></span>
                <span>Model / SKU <b className="mono">{p.sku}</b></span>
                {p.hsn && <span>HSN <b>{p.hsn}</b></span>}
              </div>
              <h1>{p.name}</h1>
              {p.summary && <p className="muted" style={{ margin: 0 }}>{p.summary}</p>}

              <div className="pdp-price">
                {priced ? (
                  <div>
                    <span className="muted" style={{ fontSize: 12.5, display: "block", fontWeight: 600 }}>{p.isDealerPrice ? "YOUR DEALER PRICE" : "PRICE"}</span>
                    <b>{rupee(p.price)}</b> <span className="gst">+ 18% GST</span>
                    {(p.wasPrice > p.price || p.mrp > p.price) && (
                      <div style={{ fontSize: 14, marginTop: 2 }}>
                        <span className="muted">{p.wasPrice > p.price ? "Was" : "MRP"} </span><s>{rupee(p.wasPrice > p.price ? p.wasPrice : p.mrp)}</s>
                        {pct > 0 && <span style={{ color: "var(--green)", fontWeight: 700, marginLeft: 8 }}>Save {pct}%</span>}
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <span className="muted" style={{ fontSize: 12.5, display: "block", fontWeight: 600 }}>PRICE</span>
                    <b style={{ fontSize: 26 }}>Price on request</b>
                    <span className="gst" style={{ display: "block" }}>Rates change daily — the desk quotes within 30 minutes</span>
                  </div>
                )}
                <div style={{ marginLeft: "auto", textAlign: "right", display: "grid", gap: 6, justifyItems: "end" }}>
                  <StockBadge stock={p.stock} />
                  {p.stock > 0 && <span className="dispatch"><Icon name="truck" size={14} /> Dispatch today · order by {SITE.dispatchCutoff}</span>}
                </div>
              </div>

              <BuyBox product={toCard(p)} />

              {!user && priced && (
                <div className="notice notice-info" style={{ marginTop: 16, fontSize: 13.5 }}>
                  <strong>Dealer?</strong> <Link href={`/login?next=/product/${p.slug}`} style={{ fontWeight: 700, color: "var(--brand)" }}>Sign in</Link> to see your dealer price, or <Link href="/dealer-register" style={{ fontWeight: 700, color: "var(--brand)" }}>apply for a dealer account</Link>.
                </div>
              )}

              <div className="info-strip">
                <div><Icon name="shield" size={18} /><span><b>Warranty</b>{p.warranty || "Brand warranty"}</span></div>
                <div><Icon name="truck" size={18} /><span><b>Delivery</b>Same day Jaipur · pan-India courier</span></div>
                <div><Icon name="receipt" size={18} /><span><b>GST invoice</b>Claim full input credit</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="wrap">
          <nav className="detail-tabs" aria-label="Product details">
            {p.overview && <a href="#overview">Description</a>}
            {p.features.length > 0 && <a href="#features">Key features</a>}
            <a href="#specs">Specifications</a>
            <a href="#shipping">Shipping &amp; warranty</a>
          </nav>

          {p.overview && (
            <div id="overview" className="anchor panel" style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 22 }}>Product description</h2>
              {p.overview.split("\n").filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
              {p.highlights.length > 0 && <div className="highlights">{p.highlights.map((h) => <div key={h}>{h}</div>)}</div>}
            </div>
          )}

          {p.features.length > 0 && (
            <div id="features" className="anchor" style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 22 }}>Key features</h2>
              <div className="feature-grid">
                {p.features.map((f, i) => (
                  <div className="feature" key={i}>
                    {f.title ? <h4>{f.title}</h4> : null}
                    {f.text && <p style={f.title ? undefined : { color: "var(--text)" }}>{f.text}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div id="specs" className="anchor" style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 22 }}>Technical specifications</h2>
            {specGroups.length ? specGroups.map((g, gi) => (
              <div className="spec-group" key={g.group + gi}>
                {g.group && <h4>{g.group}</h4>}
                <table className="specs"><tbody>
                  {g.rows.map(([k, v], i) => <tr key={k + i}><th scope="row">{k}</th><td style={{ whiteSpace: "pre-line" }}>{v}</td></tr>)}
                </tbody></table>
              </div>
            )) : <p className="muted">Detailed specifications are available on request from the sales desk.</p>}
            {p.source && (
              <p className="muted" style={{ fontSize: 13, marginTop: 10 }}>
                Specifications sourced from the <a href={p.source} target="_blank" rel="noopener nofollow" style={{ color: "var(--brand)" }}>official {brandLabel} product page</a>. Confirm critical specifications with the desk before ordering.
              </p>
            )}
          </div>

          <div id="shipping" className="anchor two-col">
            <div className="panel">
              <h2 style={{ fontSize: 20 }}>Shipping &amp; delivery</h2>
              <ul className="ticks" style={{ marginTop: 0 }}>
                <li>Counter pickup at 22 Godown, Jaipur — ready in about 2 hours (free)</li>
                <li>Same-day Jaipur delivery for orders confirmed before {SITE.dispatchCutoff} (free)</li>
                <li>Pan-India courier ₹{SITE.courierFee} per order · Rajasthan next day · metros 2–3 days</li>
                <li>Transit insurance up to invoice value</li>
              </ul>
              <Link href="/shipping-policy" className="link-arrow" style={{ marginTop: 12 }}>Shipping policy <Icon name="arrow" size={14} /></Link>
            </div>
            <div className="panel">
              <h2 style={{ fontSize: 20 }}>Warranty &amp; RMA</h2>
              <p>{p.warranty || "Brand warranty"}{/warranty/i.test(p.warranty) ? "" : " warranty"}. Dead-on-arrival units are replaced from our counter within 7 days of invoice.</p>
              <div className="kv">
                <div><span>DOA window</span><b>7 days</b></div>
                <div><span>RMA turnaround</span><b>3–5 working days</b></div>
                <div><span>RMA desk</span><b>93588 61191</b></div>
              </div>
              <Link href="/rma" className="link-arrow">Raise an RMA <Icon name="arrow" size={14} /></Link>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="wrap">
            <div className="sec-head"><div><span className="eyebrow">Related products</span><h2>More in {p.sub}</h2></div><Link href={`/category/${p.category}`} className="link-arrow">View category <Icon name="arrow" size={14} /></Link></div>
            <ProductGrid products={related.map(toCard)} cols={4} />
          </div>
        </section>
      )}
      <RecentlyViewed exclude={p.slug} />
    </>
  );
}
