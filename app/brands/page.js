import Link from "next/link";
import PageHead from "@/components/PageHead";
import BrandLogo from "@/components/BrandLogo";
import { getBrands } from "@/lib/products";

export const metadata = { title: "All brands", description: "Authorized IT hardware brands distributed by Magnifying Solutions: HP, Dell, Lenovo, Intel, Seagate, SanDisk, Hikvision and more.", alternates: { canonical: "/brands" } };

export default async function Brands() {
  const brands = await getBrands();
  const groups = brands.reduce((m, b) => {
    const k = /[a-z]/i.test(b.name[0]) ? b.name[0].toUpperCase() : "#";
    (m[k] = m[k] || []).push(b);
    return m;
  }, {});
  return (
    <>
      <PageHead crumbs={[{ label: "Brands" }]} eyebrow="Authorized distribution" title="Shop by brand">
        Every unit comes from the brand or its national distributor, serial-verified, with a GST invoice.
      </PageHead>
      <section className="section">
        <div className="wrap">
          <div className="chips" style={{ marginBottom: 24 }}>
            {Object.keys(groups).sort().map((k) => <a key={k} href={`#b-${k}`} className="chip" style={{ fontSize: 13, padding: "6px 11px", background: "#fff" }}>{k}</a>)}
          </div>
          {Object.keys(groups).sort().map((k) => (
            <div key={k} id={`b-${k}`} className="anchor" style={{ marginBottom: 28 }}>
              <h3 style={{ color: "var(--brand)" }}>{k}</h3>
              <div className="brand-grid">
                {groups[k].map((b) => (
                  <Link key={b.slug} href={`/brand/${b.slug}`} className="brand-tile brand-tile-lg" title={b.name}>
                    <BrandLogo slug={b.slug} name={b.name} />
                    <small className="muted" style={{ fontSize: 11.5, fontWeight: 500, fontFamily: "var(--sans)" }}>{b.count ? `${b.count} product${b.count > 1 ? "s" : ""}` : "On request"}</small>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
