import PageHead from "@/components/PageHead";
import EnquiryForm from "@/components/EnquiryForm";
import Icon from "@/components/Icon";
import { getCurrentUser } from "@/lib/auth";
import JsonLd from "@/components/JsonLd";
import { webPageSchema } from "@/lib/schema";
import { SITE, DESKS, deskHref } from "@/data/site";

export const metadata = { title: "Contact us", description: "Contact Magnifying Solutions — Kota head office & counter, department phone lines and email.", alternates: { canonical: "/contact" } };

export default async function Contact() {
  const user = await getCurrentUser();
  return (
    <>
      <JsonLd data={webPageSchema("ContactPage", "Contact Magnifying Solutions", "/contact", "Kota head office & counter, department phone lines and email.")} />
      <PageHead crumbs={[{ label: "Contact" }]} eyebrow="Contact & counters" title="Reach the desk that handles your job">
        Call a department, message us on WhatsApp, visit our Kota counter, or send an enquiry below. Counter hours: {SITE.hours}.
      </PageHead>
      <section className="section">
        <div className="wrap">
          <div className="desks" style={{ marginBottom: 32 }}>
            {DESKS.map((d) => (
              <a key={d.num} className="desk" href={deskHref(d)} {...(d.wa ? { target: "_blank", rel: "noopener" } : {})}>
                <small>{d.name}</small>
                <b style={{ display: "flex", alignItems: "center", gap: 6 }}><Icon name={d.wa ? "whatsapp" : "telephone"} size={14} style={{ color: d.wa ? "#128c4b" : "var(--brand)" }} />{d.num}</b>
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
                <h3>{SITE.kota.title}</h3>
                <p className="muted">{SITE.kota.address}</p>
                <div style={{ display: "grid", gap: 8 }}>
                  <a className="btn btn-dark" href={`tel:${SITE.kota.tel}`}><Icon name="telephone" size={16} /> {SITE.kota.phone}</a>
                  <a className="btn btn-wa" href={`https://wa.me/${SITE.kota.whatsapp}`} target="_blank" rel="noopener"><Icon name="whatsapp" size={16} /> WhatsApp Kota</a>
                  <a className="btn btn-outline" href={SITE.kota.map} target="_blank" rel="noopener"><Icon name="pin" size={16} /> Get directions</a>
                </div>
              </div>
              <div className="panel">
                <h3>Email</h3>
                <dl className="contact-list">
                  {[["Enquiries", SITE.email], ["Sales", SITE.salesEmail], ["Service & support", SITE.serviceEmail], ["Accounts", SITE.accountsEmail]].map(([k, e]) => (
                    <div key={e}><dt>{k}</dt><dd><a href={`mailto:${e}`}>{e}</a></dd></div>
                  ))}
                </dl>
              </div>
              <div className="panel">
                <h3>Company details</h3>
                <dl className="contact-list">
                  <div><dt>Company</dt><dd>{SITE.legalName}</dd></div>
                  <div><dt>GSTIN</dt><dd className="mono">{SITE.gstin}</dd></div>
                  <div><dt>CIN</dt><dd className="mono">{SITE.cin}</dd></div>
                </dl>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
