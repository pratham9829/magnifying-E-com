import Link from "next/link";
import Icon from "@/components/Icon";
import { BANNERS, IMG } from "@/data/site";
import JsonLd from "@/components/JsonLd";
import { webPageSchema } from "@/lib/schema";

export const metadata = { title: "About us", description: "Magnifying Solutions — authorized IT hardware distributor in Jaipur since 2008, with counters in Jaipur and Kota.", alternates: { canonical: "/about" } };

const TIMELINE = [
  ["2008", "Opened as a single hardware counter in Jaipur."],
  ["2013", "Added laptop spares and printer consumables; first pan-Rajasthan dealer network."],
  ["2017", "Moved to the 22 Godown warehouse — same-day dispatch became standard."],
  ["2021", "CCTV, biometrics and networking divisions added with site survey and BOQ support."],
  ["2024", "Second counter in Kota and an online catalogue with live stock for registered dealers."],
];

const COMMITMENTS = [
  ["shield", "Authorized stock only", "Every unit comes from the brand or its national distributor, serial verified."],
  ["tag", "One price, stated upfront", "Slab pricing published to dealers — no haggling, no hidden margins."],
  ["truck", "Dispatch the same day", "Orders confirmed before 4 PM leave the warehouse the same evening."],
  ["wrench", "RMA handled in-house", "Dead-on-arrival units replaced from our counter, no service-centre queue."],
];

export default function About() {
  return (
    <>
      <JsonLd data={webPageSchema("AboutPage", "About Magnifying Solutions", "/about", "Authorized IT hardware distributor in Jaipur since 2008.")} />
      <section className="hero">
        <div className="wrap">
          <div>
            <span className="eyebrow" style={{ color: "#67e8f9" }}>About Magnifying Solutions · Since 2008</span>
            <h1>Eighteen years behind the same <em>counter</em>.</h1>
            <p className="lead">
              Magnifying ECOM started as a single-shop hardware supplier in Jaipur and grew into a distribution desk that
              resellers, system integrators and IT departments across Rajasthan order from every day.
            </p>
            <div className="hero-cta">
              <Link href="/dealer-register" className="btn btn-primary">Open a dealer account</Link>
              <Link href="/contact" className="btn btn-ghost-light">Talk to the desk</Link>
            </div>
          </div>
          <div style={{ borderRadius: 16, overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,.3)", background: "#0e2a50" }}>
            <img src={IMG(BANNERS[1], 1200)} alt="Magnifying Solutions warehouse, 22 Godown Jaipur" style={{ width: "100%", height: "auto" }} />
          </div>
        </div>
      </section>

      <section className="trustbar">
        <div className="wrap">
          <div className="trust"><div><b>2008</b><span>Trading since</span></div></div>
          <div className="trust"><div><b>10,000+</b><span>Customers served</span></div></div>
          <div className="trust"><div><b>150+</b><span>Brands distributed</span></div></div>
          <div className="trust"><div><b>2 counters</b><span>Jaipur &amp; Kota</span></div></div>
        </div>
      </section>

      <section className="section section-white anchor" id="services">
        <div className="wrap">
          <div className="sec-head"><div><span className="eyebrow">Our services</span><h2>More than a hardware counter</h2></div></div>
          <div className="why-grid">
            <div className="why"><span className="ic"><Icon name="package" size={22} /></span><h3>Distribution</h3><p>Authorized stock from 150+ brands for resellers, integrators and institutions, with dealer pricing.</p></div>
            <div className="why"><span className="ic"><Icon name="file" size={22} /></span><h3>Project BOQs</h3><p>Site surveys and consolidated quotations for CCTV, networking and office IT roll-outs.</p></div>
            <div className="why"><span className="ic"><Icon name="cpu" size={22} /></span><h3>Custom builds</h3><p>Office, CAD, gaming and surveillance PCs assembled and bench-tested before dispatch.</p></div>
            <div className="why"><span className="ic"><Icon name="wrench" size={22} /></span><h3>RMA &amp; support</h3><p>In-house RMA desk with DOA replacement from counter stock and brand warranty handling.</p></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap two-col">
          <div>
            <span className="eyebrow">Our story</span>
            <h2>From one counter to a state-wide desk</h2>
            <div className="timeline" style={{ marginTop: 24 }}>
              {TIMELINE.map(([y, t]) => (
                <div className="tl" key={y}><b>{y}</b><p style={{ margin: "4px 0 0" }}>{t}</p></div>
              ))}
            </div>
          </div>
          <div>
            <span className="eyebrow">What we commit to</span>
            <h2>Four promises on every invoice</h2>
            <div className="grid grid-2" style={{ marginTop: 24 }}>
              {COMMITMENTS.map(([icon, h, b]) => (
                <div className="sol-card" key={h}>
                  <span className="cat-icon"><Icon name={icon} size={24} /></span>
                  <h3 style={{ margin: 0 }}>{h}</h3>
                  <p className="muted" style={{ margin: 0, fontSize: 14 }}>{b}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "#fff", borderTop: "1px solid var(--line)" }}>
        <div className="wrap two-col">
          <div>
            <span className="eyebrow">Who orders from us</span>
            <h2>Built for people who resell, install and maintain IT</h2>
            <div className="chips" style={{ marginTop: 16 }}>
              {["Retail computer shops", "System integrators", "CCTV installers", "Schools & hospitals", "Corporate IT departments"].map((c) => (
                <span key={c} className="chip" style={{ fontSize: 13, padding: "8px 12px" }}>{c}</span>
              ))}
            </div>
          </div>
          <div>
            <span className="eyebrow">Coverage</span>
            <h2>Jaipur, Kota and every district beyond</h2>
            <p className="muted">
              Counter and warehouse in Jaipur, second counter in Kota, courier partners covering every district of
              Rajasthan and all metros.
            </p>
            <Link href="/contact" className="link-arrow">SEE BOTH COUNTERS →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
