import PageHead from "@/components/PageHead";
import EnquiryForm from "@/components/EnquiryForm";
import Icon from "@/components/Icon";
import { getCurrentUser } from "@/lib/auth";
import JsonLd from "@/components/JsonLd";
import { webPageSchema } from "@/lib/schema";
import { SITE, DESKS, waLink } from "@/data/site";

export const metadata = { title: "Contact us", description: "Contact Magnifying Solutions — Jaipur warehouse & counter, Kota counter, WhatsApp desks and email.", alternates: { canonical: "/contact" } };

export default async function Contact() {
  const user = await getCurrentUser();
  return (
    <>
      <JsonLd data={webPageSchema("ContactPage", "Contact Magnifying Solutions", "/contact", "Jaipur warehouse & counter, Kota counter, WhatsApp desks and email.")} />
      <PageHead crumbs={[{ label: "Contact" }]} eyebrow="Contact & counters" title="Reach the desk that handles your job">
        Message a department on WhatsApp, visit a counter, or send an enquiry below. Counter hours: {SITE.hours}.
      </PageHead>
      <section className="section">
        <div className="wrap">
          <div className="desks" style={{ marginBottom: 32 }}>
            {DESKS.map((d) => (
              <a key={d.name} className="desk" href={waLink(d.num)} target="_blank" rel="noopener">
                <small>{d.name}</small>
                <b style={{ display: "flex", alignItems: "center", gap: 6 }}><Icon name="whatsapp" size={14} style={{ color: "#128c4b" }} />{d.num}</b>
              </a>
            ))}
          </div>
          <div className="side-col">
            <div className="panel">
              <h2 style={{ fontSize: 22 }}>Send an enquiry</h2>
              <EnquiryForm type="CONTACT" defaults={user ? { name: user.name, phone: user.phone, email: user.email, businessName: user.businessName } : {}}
                topics={["Product enquiry", "Bulk quotation", "Dealer account", "RMA / replacement", "Site survey", "Other"]} />
            </div>
            <aside style={{ display: "grid", gap: 16, alignContent: "start" }}>
              <div className="panel">
                <span className="eyebrow">Head office</span>
                <h3>{SITE.jaipur.title}</h3>
                <p className="muted">{SITE.jaipur.address}</p>
                <div style={{ display: "grid", gap: 8 }}>
                  <a className="btn btn-dark" href={`tel:${SITE.jaipur.tel}`}><Icon name="telephone" size={16} /> {SITE.jaipur.phone}</a>
                  <a className="btn btn-outline" href={SITE.jaipur.map} target="_blank" rel="noopener"><Icon name="pin" size={16} /> Get directions</a>
                </div>
              </div>
              <div className="panel">
                <span className="eyebrow">Branch</span>
                <h3>{SITE.kota.title}</h3>
                <p className="muted">{SITE.kota.address}</p>
                <div style={{ display: "grid", gap: 8 }}>
                  <a className="btn btn-wa" href={`https://wa.me/${SITE.kota.whatsapp}`} target="_blank" rel="noopener"><Icon name="whatsapp" size={16} /> WhatsApp Kota</a>
                  <a className="btn btn-outline" href={SITE.kota.map} target="_blank" rel="noopener"><Icon name="pin" size={16} /> Get directions</a>
                </div>
              </div>
              <div className="panel">
                <h3>Email</h3>
                <a href={`mailto:${SITE.email}`} style={{ color: "var(--brand)", fontWeight: 700 }}>{SITE.email}</a>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
