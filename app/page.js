import Link from "next/link";
import Icon from "@/components/Icon";
import Configurator from "@/components/Configurator";
import ProductImage from "@/components/ProductImage";
import { ProductGrid } from "@/components/ProductCard";
import RecentlyViewed from "@/components/RecentlyViewed";
import { getAllProducts, getCategories, getBrands, toCard } from "@/lib/products";
import { prisma } from "@/lib/db";
import { hasPrice, rupee } from "@/lib/pricing";
import { SITE, DESKS, waLink } from "@/data/site";

export const metadata = { alternates: { canonical: "/" } };

const QUICK = [
  ["HP Smart Tank", "smart tank"],
  ["Laser printers", "laserjet"],
  ["SanDisk pen drives", "sandisk pen"],
  ["Portable SSD", "portable ssd"],
  ["Seagate SkyHawk", "skyhawk"],
  ["Intel processors", "intel"],
];

const WHY = [
  ["shield", "100% authorized stock", "Every unit sourced from the brand or its national distributor, serial-verified, with a GST invoice."],
  ["truck", "Same-day dispatch", "Orders confirmed before 4 PM leave our Jaipur warehouse the same evening. Pan-India courier."],
  ["building", "Built for businesses", "Dealer pricing, GST input credit, bulk quotations and credit terms for registered dealers."],
  ["wrench", "In-house RMA desk", "Dead-on-arrival units replaced from our counter within 7 days — no service-centre queue."],
];

const SOLUTIONS = [
  { n: "01", title: "CCTV kits, 4 to 64 channels", body: "Cameras, NVR/DVR, surveillance HDDs, racks and cabling bundled per site.", brands: ["Hikvision", "CP Plus", "Dahua", "Prama", "Seagate SkyHawk"], href: "/category/cctv-surveillance", cta: "Explore CCTV" },
  { n: "02", title: "Office networking & Wi-Fi", body: "Managed switches, firewalls, access points and structured cabling.", brands: ["Cisco", "Ubiquiti", "D-Link", "TP-Link", "Sophos"], href: "/category/servers-networking", cta: "Explore networking" },
  { n: "03", title: "Office printing fleets", body: "Laser and ink tank printers with consumables and on-site setup for branches.", brands: ["HP", "Canon", "Epson", "Brother"], href: "/category/printers-scanners", cta: "Explore printers" },
];

export default async function Home() {
  const [all, categories, brands, testimonials] = await Promise.all([
    getAllProducts(),
    getCategories(),
    getBrands(),
    prisma.testimonial.findMany({ where: { isActive: true }, orderBy: { createdAt: "desc" }, take: 3 }),
  ]);
  const by = (slug) => all.find((p) => p.slug === slug);
  // Prefer products with self-hosted official photos for the visual sections.
  const ownImg = (p) => p.img?.startsWith("/products/") || p.img?.startsWith("/uploads/") || p.img?.startsWith("http");
  const heroTiles = ["hp-smart-tank-585-all-in-one-printer-dark-surf-blue", "sandisk-extreme-pro-portable-ssd-1tb", "seagate-skyhawk-4tb-surveillance-hard-disk", "hp-laserjet-pro-mfp-m126nw-plus-printer"].map(by).filter(Boolean);

  const featuredPicks = ["hp-laserjet-pro-mfp-4104dw-printer", "hp-smart-tank-750-all-in-one-printer", "sandisk-extreme-portable-ssd-1tb", "seagate-one-touch-2tb-portable-external-hdd", "hp-laser-mfp-323sdnw-printer", "sandisk-ultra-microsd-256gb", "seagate-skyhawk-2tb-surveillance-hard-disk", "hp-smart-tank-580-all-in-one-printer"];
  const featured = [...all.filter((p) => p.tags.includes("featured") && ownImg(p)), ...featuredPicks.map(by).filter(Boolean)].slice(0, 8);
  const deals = all.filter((p) => p.wasPrice > p.price).slice(0, 4);
  const shown = new Set(featured.map((p) => p.slug));
  const best = [...all].filter((p) => ownImg(p) && !shown.has(p.slug)).sort((a, b) => b.salesCount - a.salesCount || b.views - a.views || b.stock - a.stock).slice(0, 8);
  const fresh = [...all].filter(ownImg).sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const topBrands = brands.filter((b) => b.count).concat(brands.filter((b) => !b.count)).slice(0, 24);

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="wrap">
          <div>
            <span className="eyebrow" style={{ color: "#67e8f9" }}>B2B &amp; retail · Jaipur · Since {SITE.since}</span>
            <h1>Your complete <em>IT hardware</em> &amp; technology partner</h1>
            <p className="lead">
              Laptops, printers, CCTV, networking, storage and components from 150+ authorized brands — live counter
              stock, GST invoices, dealer pricing and same-day dispatch from our Jaipur warehouse.
            </p>
            <div className="hero-cta">
              <Link href="/categories" className="btn btn-primary" style={{ padding: "13px 22px" }}><Icon name="grid" size={18} /> Shop products</Link>
              <Link href="/quotation" className="btn btn-ghost-light" style={{ padding: "13px 22px" }}><Icon name="file" size={18} /> Request a quote</Link>
            </div>
            <div className="hero-badges">
              <span><Icon name="shield" size={16} /> Authorized stock</span>
              <span><Icon name="receipt" size={16} /> GST invoice</span>
              <span><Icon name="truck" size={16} /> Same-day dispatch</span>
            </div>
            <div className="quickfind" style={{ marginTop: 26 }}>
              <span>Popular:</span>
              {QUICK.map(([l, q]) => <Link key={l} href={`/search?q=${encodeURIComponent(q)}`}>{l}</Link>)}
            </div>
          </div>
          <div className="hero-visual">
            {heroTiles.map((p) => (
              <Link key={p.slug} href={`/product/${p.slug}`} className="hero-tile">
                <div className="img"><ProductImage product={p} eager /></div>
                <small>{p.brand}</small>
                <strong>{p.name.length > 48 ? p.name.slice(0, 46) + "…" : p.name}</strong>
                <span style={{ fontWeight: 700, color: "var(--brand)", fontSize: 14 }}>{hasPrice(p) ? rupee(p.price) : "Get best price →"}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section className="trustbar">
        <div className="wrap">
          <div className="trust"><span className="ic"><Icon name="award" size={22} /></span><div><b>18+ years</b><span>In IT hardware trade</span></div></div>
          <div className="trust"><span className="ic"><Icon name="star" size={22} /></span><div><b>150+ brands</b><span>Authorized distribution</span></div></div>
          <div className="trust"><span className="ic"><Icon name="users" size={22} /></span><div><b>10,000+ partners</b><span>Resellers &amp; IT teams</span></div></div>
          <div className="trust"><span className="ic"><Icon name="truck" size={22} /></span><div><b>Same-day dispatch</b><span>Order before 4 PM</span></div></div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head">
            <div><span className="eyebrow">Shop by category</span><h2>Everything your office runs on</h2></div>
            <Link href="/categories" className="link-arrow">All categories <Icon name="arrow" size={15} /></Link>
          </div>
          <div className="cat-grid">
            {categories.map((c) => (
              <Link key={c.slug} href={`/category/${c.slug}`} className="cat-card">
                <span className="cat-icon"><Icon name={c.icon} size={26} /></span>
                <strong>{c.name}</strong>
                <small>{c.blurb}</small>
                <span className="count">{c.count ? `${c.count} products` : "Available on request"} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="section section-white">
        <div className="wrap">
          <div className="sec-head">
            <div><span className="eyebrow">Featured products</span><h2>Popular with offices &amp; resellers</h2></div>
            <Link href="/search" className="link-arrow">View all products <Icon name="arrow" size={15} /></Link>
          </div>
          <ProductGrid products={featured.map(toCard)} cols={4} scroll />
        </div>
      </section>

      {/* DEALS */}
      {deals.length > 0 && (
        <section className="section deal-band">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <span className="eyebrow">Latest offers</span>
                <h2>Exclusive business deals</h2>
                <span className="deal-timer"><Icon name="clock" size={13} /> Updated every Monday · valid till Saturday 8 PM</span>
              </div>
              <Link href="/deals" className="link-arrow">All deals <Icon name="arrow" size={15} /></Link>
            </div>
            <ProductGrid products={deals.map(toCard)} cols={4} scroll />
          </div>
        </section>
      )}

      {/* BEST SELLERS */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head">
            <div><span className="eyebrow">Best selling</span><h2>What our customers re-order</h2></div>
            <Link href="/search?sort=best" className="link-arrow">See best sellers <Icon name="arrow" size={15} /></Link>
          </div>
          <ProductGrid products={best.map(toCard)} cols={4} scroll />
        </div>
      </section>

      {/* BULK / B2B */}
      <section className="section-sm">
        <div className="wrap">
          <div className="sec-head"><div><span className="eyebrow">Bulk purchase solutions</span><h2>Buying for a business or a project?</h2></div></div>
          <div className="b2b">
            <div className="b2b-card b2b-blue">
              <Icon name="upload" size={28} />
              <h3>Upload your BOM</h3>
              <p>Send an Excel or CSV requirement list and get one consolidated GST quotation within 30 minutes.</p>
              <Link href="/quotation" className="btn btn-dark" style={{ alignSelf: "flex-start" }}>Request a quotation</Link>
            </div>
            <div className="b2b-card b2b-dark">
              <Icon name="building" size={28} />
              <h3>Open a dealer account</h3>
              <p>GSTIN-verified dealers get dealer pricing on every product, quotation history and priority support.</p>
              <Link href="/dealer-register" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>Become a dealer</Link>
            </div>
            <div className="b2b-card b2b-light">
              <Icon name="whatsapp" size={28} style={{ color: "#128c4b" }} />
              <h3>Daily stock &amp; rate sheet</h3>
              <p className="muted">Get the full counter stock list with dealer rates on WhatsApp every morning.</p>
              <a className="btn btn-wa" style={{ alignSelf: "flex-start" }} href={waLink(SITE.whatsappSales.num, "Hi, please add me to the daily stock & rate sheet. Firm name: ")} target="_blank" rel="noopener">Request the sheet</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section"><div className="wrap"><Configurator /></div></section>

      {/* NEW ARRIVALS */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head">
            <div><span className="eyebrow">New arrivals</span><h2>Just landed in stock</h2></div>
            <Link href="/search?sort=new" className="link-arrow">All new arrivals <Icon name="arrow" size={15} /></Link>
          </div>
          <ProductGrid products={fresh.map(toCard)} cols={5} scroll />
        </div>
      </section>

      {/* WHY */}
      <section className="section section-white">
        <div className="wrap">
          <div className="sec-head"><div><span className="eyebrow">Why Magnifying Solutions</span><h2>A distributor you can build a business on</h2></div></div>
          <div className="why-grid">
            {WHY.map(([icon, h, b]) => (
              <div className="why" key={h}><span className="ic"><Icon name={icon} size={22} /></span><h3>{h}</h3><p>{b}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* SOLUTIONS */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head"><div><span className="eyebrow">Project solutions</span><h2>Site surveys, BOQs and installation-ready bundles</h2></div></div>
          <div className="grid grid-3">
            {SOLUTIONS.map((s) => (
              <div key={s.n} className="sol-card">
                <span className="num">{s.n}</span>
                <h3>{s.title}</h3>
                <p className="muted" style={{ margin: 0 }}>{s.body}</p>
                <div className="chips">{s.brands.map((b) => <span key={b} className="chip">{b}</span>)}</div>
                <Link href={s.href} className="link-arrow" style={{ marginTop: 6 }}>{s.cta} <Icon name="arrow" size={14} /></Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BRANDS */}
      <section className="section section-white">
        <div className="wrap">
          <div className="sec-head">
            <div><span className="eyebrow">Top IT brands</span><h2>Brands we distribute</h2></div>
            <Link href="/brands" className="link-arrow">All brands <Icon name="arrow" size={15} /></Link>
          </div>
          <div className="brand-grid">
            {topBrands.map((b) => <Link key={b.slug} href={`/brand/${b.slug}`} className="brand-tile">{b.name}</Link>)}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS — managed in Admin → Testimonials; hidden until real ones are added */}
      {testimonials.length > 0 && (
        <section className="section">
          <div className="wrap">
            <div className="sec-head"><div><span className="eyebrow">Customer testimonials</span><h2>What our partners say</h2></div></div>
            <div className="testi-grid">
              {testimonials.map((t) => (
                <figure className="testi" key={t.id} style={{ margin: 0 }}>
                  <div style={{ color: "var(--amber)", display: "flex", gap: 2, marginBottom: 10 }}>{[1, 2, 3, 4, 5].map((i) => <Icon key={i} name="star" size={15} />)}</div>
                  <blockquote style={{ margin: 0 }}><p>“{t.quote}”</p></blockquote>
                  <figcaption><b>{t.name}</b>{t.company && <span className="muted"> · {t.company}</span>}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <RecentlyViewed />

      {/* COUNTER + DESKS */}
      <section className="section" style={{ paddingTop: testimonials.length ? 0 : 64 }}>
        <div className="wrap side-col" style={{ gridTemplateColumns: "1fr 1.6fr" }}>
          <div className="panel" style={{ background: "var(--ink)", color: "#cbd5e1", border: 0 }}>
            <span className="eyebrow" style={{ color: "#67e8f9" }}>Visit the counter</span>
            <h3 style={{ color: "#fff", fontSize: 22 }}>Walk in, pick up in 2 hours</h3>
            <p>{SITE.jaipur.address}</p>
            <p style={{ fontSize: 13.5 }}>{SITE.hours} · Same-day dispatch cut-off {SITE.dispatchCutoff}</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <a className="btn btn-primary" href={`tel:${SITE.counterPhone.tel}`}><Icon name="telephone" size={16} /> Call counter</a>
              <a className="btn btn-ghost-light" href={SITE.jaipur.map} target="_blank" rel="noopener"><Icon name="pin" size={16} /> Directions</a>
            </div>
          </div>
          <div>
            <div className="sec-head" style={{ marginBottom: 14 }}><div><span className="eyebrow">Department desks · WhatsApp</span><h3 style={{ margin: 0, fontSize: 22 }}>Message the desk that handles your job</h3></div></div>
            <div className="desks">
              {DESKS.map((d) => (
                <a key={d.name} className="desk" href={waLink(d.num)} target="_blank" rel="noopener"><small>{d.name}</small><b>{d.num}</b></a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
