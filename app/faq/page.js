import Link from "next/link";
import PageHead from "@/components/PageHead";
import JsonLd from "@/components/JsonLd";
import { faqSchema } from "@/lib/schema";

export const metadata = { title: "Help & FAQ", description: "Answers on pricing, GST invoices, payment, delivery, warranty and RMA at Magnifying ECOM.", alternates: { canonical: "/faq" } };

const FAQ = [
  ["Ordering & pricing", [
    ["Are the prices on the site inclusive of GST?", "No. All prices are dealer prices excluding 18% GST. GST is added on the invoice and you can claim full input credit."],
    ["How do I get a lower price for bulk quantities?", "Every product page shows slab pricing for 1–4, 5–19 and 20–49 units. For 50+ units or mixed BOMs, use the Quotation desk for a consolidated rate."],
    ["Can I buy without a GST number?", "Yes, at the published price. A GSTIN is required for a dealer account, slab pricing and a B2B tax invoice."],
    ["How do I place an order?", "Add items to the cart and place the order on WhatsApp, or send your list to the Quotation desk. The sales desk confirms stock before you pay."],
  ]],
  ["Payment", [
    ["Which payment methods do you accept?", "NEFT / RTGS / UPI to our HDFC account, cheque (dispatched after realisation) and dealer credit for approved accounts."],
    ["Do you offer credit?", "Credit terms are available for registered dealers. Ask our accounts desk (73740 06421)."],
  ]],
  ["Delivery", [
    ["What is the same-day dispatch cut-off?", "Orders confirmed before 4 PM leave the warehouse the same evening. Kota deliveries reach you by 9 PM."],
    ["How much is shipping?", "Counter pickup and Kota same-day delivery are free. Pan-India courier is ₹340 per order; bulk consignments are quoted separately."],
    ["How do I track my order?", "The dispatch desk WhatsApps the docket number. You can also use the Track order page."],
  ]],
  ["Warranty & RMA", [
    ["What if a product is dead on arrival?", "DOA units are replaced from our counter within 7 days of invoice — no waiting on the brand service centre."],
    ["How long do warranty claims take?", "Typically 3–5 working days through our in-house hardware service desk (73740 06422)."],
  ]],
];

export default function Faq() {
  return (
    <>
      <JsonLd data={faqSchema(FAQ)} />
      <PageHead crumbs={[{ label: "Help & FAQ" }]} eyebrow="Help & FAQ" title="Answers before you call">
        Can't find it here? Message the right desk from the contact page — most replies come within minutes.
      </PageHead>
      <section className="section">
        <div className="wrap side-col">
          <div className="faq">
            {FAQ.map(([group, items]) => (
              <div key={group} style={{ marginBottom: 28 }}>
                <span className="eyebrow">{group}</span>
                {items.map(([q, a]) => (
                  <details key={q}><summary>{q}</summary><p>{a}</p></details>
                ))}
              </div>
            ))}
          </div>
          <aside className="panel" style={{ position: "sticky", top: 140 }}>
            <h3>Still need help?</h3>
            <p className="muted">The desk is open Mon–Sat, 10 AM – 8 PM.</p>
            <Link href="/contact" className="btn btn-primary btn-block">Contact the desk</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
