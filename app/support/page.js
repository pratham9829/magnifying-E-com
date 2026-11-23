import Link from "next/link";
import Icon from "@/components/Icon";
import PageHead from "@/components/PageHead";
import EnquiryForm from "@/components/EnquiryForm";
import { getCurrentUser } from "@/lib/auth";
import { SITE, DESKS, waLink } from "@/data/site";

export const metadata = { title: "Support centre", description: "WhatsApp support, support tickets, warranty & RMA, order tracking, shipping and returns help.", alternates: { canonical: "/support" } };

const HELP = [
  ["truck", "Track an order", "Live status, courier and docket number", "/track-order"],
  ["wrench", "Warranty & RMA", "DOA replacement and warranty claims", "/rma"],
  ["refresh", "Returns & refunds", "Eligibility and refund timelines", "/returns-policy"],
  ["package", "Shipping & delivery", "Cut-offs, charges and timelines", "/shipping-policy"],
  ["file", "Bulk quotation", "Upload a BOM for a GST quote", "/quotation"],
  ["headset", "FAQs", "Answers to common questions", "/faq"],
];

export default async function Support() {
  const user = await getCurrentUser();
  return (
    <>
      <PageHead crumbs={[{ label: "Support" }]} eyebrow="Support centre" title="How can we help?">
        Message the right desk on WhatsApp, raise a ticket, or find answers below. Counter hours: {SITE.hours}.
      </PageHead>
      <section className="section-sm">
        <div className="wrap">
          <div className="grid grid-3" style={{ marginBottom: 32 }}>
            {HELP.map(([icon, t, d, href]) => (
              <Link key={t} href={href} className="cat-card" style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                <span className="cat-icon"><Icon name={icon} size={22} /></span>
                <span><strong style={{ display: "block" }}>{t}</strong><small>{d}</small></span>
              </Link>
            ))}
          </div>
          <div className="side-col">
            <div className="panel anchor" id="ticket">
              <h2 style={{ fontSize: 22 }}>Raise a support ticket</h2>
              <p className="muted">You’ll get a ticket number by email. {user ? "Track replies in your account." : <><Link href="/login?next=/support" style={{ color: "var(--brand)" }}>Sign in</Link> to track replies in your account.</>}</p>
              <EnquiryForm type="TICKET" showOrderRef submitLabel="Submit ticket"
                defaults={user ? { name: user.name, phone: user.phone, email: user.email, businessName: user.businessName } : {}}
                topics={["Order / delivery", "Payment / invoice", "Product information", "Technical support", "Dealer account", "Website issue", "Other"]} />
            </div>
            <aside style={{ display: "grid", gap: 16, alignContent: "start" }}>
              <div className="panel">
                <h3>WhatsApp desks</h3>
                <div style={{ display: "grid", gap: 8 }}>
                  {DESKS.map((d) => (
                    <a key={d.name} href={waLink(d.num)} target="_blank" rel="noopener" style={{ display: "flex", justifyContent: "space-between", fontSize: 14, padding: "6px 0", borderBottom: "1px dashed var(--line)" }}>
                      <span>{d.name}</span><b style={{ color: "#128c4b" }}>{d.num}</b>
                    </a>
                  ))}
                </div>
              </div>
              <div className="panel">
                <h3>Call or email</h3>
                <p style={{ margin: 0, fontSize: 14 }}><a href={`tel:${SITE.counterPhone.tel}`}>{SITE.counterPhone.label}</a><br /><a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
