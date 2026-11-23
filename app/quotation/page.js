import PageHead from "@/components/PageHead";
import Icon from "@/components/Icon";
import { getProductBySlug } from "@/lib/products";
import { getCurrentUser } from "@/lib/auth";
import { SITE, waLink } from "@/data/site";
import QuotationForm from "./QuotationForm";

export const metadata = { title: "Request a quotation (RFQ)", description: "Send a requirement list or BOM and get one consolidated GST quotation within 30 minutes.", alternates: { canonical: "/quotation" } };

export default async function Quotation({ searchParams }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const item = sp?.item ? await getProductBySlug(String(sp.item)) : null;
  const qty = Math.max(1, Math.min(9999, parseInt(sp?.qty) || 1));
  const prefill = item ? `${qty} x ${item.name} (SKU ${item.sku})` : String(sp?.items || sp?.need || "").slice(0, 4000);

  return (
    <>
      <PageHead crumbs={[{ label: "Request a quote" }]} eyebrow="Quotation desk · RFQ" title="One list in, one priced quote out">
        Paste your requirement or upload a BOM. The desk checks live stock at both counters and replies with a GST quotation within 30 minutes during counter hours.
      </PageHead>
      <section className="section">
        <div className="wrap side-col">
          <div className="panel">
            <QuotationForm prefill={prefill} user={user ? { name: user.name, email: user.email, phone: user.phone, businessName: user.businessName, gstin: user.gstin, city: user.city } : null} />
          </div>
          <aside style={{ display: "grid", gap: 16, alignContent: "start" }}>
            <div className="panel">
              <h3>How the desk works</h3>
              <ul className="ticks" style={{ margin: 0 }}>
                <li>Live stock checked across Jaipur and Kota</li>
                <li>Quantity pricing applied to every line</li>
                <li>Alternatives suggested for anything out of stock</li>
                <li>GST quotation valid for 48 hours</li>
                <li>Signed-in requests appear in your quotation history</li>
              </ul>
            </div>
            <div className="panel" style={{ background: "var(--green-soft)", borderColor: "#bbf7d0" }}>
              <h3>Prefer WhatsApp?</h3>
              <p className="muted">Send the file straight to the sales desk.</p>
              <a className="btn btn-wa btn-block" href={waLink(SITE.whatsappSales.num, "Hi, sharing my BOM for a quotation.")} target="_blank" rel="noopener"><Icon name="whatsapp" size={18} /> {SITE.whatsappSales.label}</a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
