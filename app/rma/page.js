import PageHead from "@/components/PageHead";
import EnquiryForm from "@/components/EnquiryForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Warranty & RMA", description: "Raise a warranty or RMA request. Dead-on-arrival units replaced within 7 days of invoice.", alternates: { canonical: "/rma" } };

const STEPS = [
  ["01", "Raise the RMA", "Submit the invoice number, serial number and fault below."],
  ["02", "Get an RMA number", "The desk checks warranty and confirms the RMA within the same working day."],
  ["03", "Send or drop the unit", "Pack it with all accessories, write the RMA number on the box, drop at the counter or courier it."],
  ["04", "Replacement or repair", "DOA units are swapped from counter stock. Warranty claims turn around in 3–5 working days."],
];

export default async function RMA() {
  const user = await getCurrentUser();
  return (
    <>
      <PageHead crumbs={[{ label: "Warranty & RMA" }]} eyebrow="Warranty & RMA" title="In-house RMA. No service-centre queue.">
        Dead-on-arrival units are replaced from our counter within 7 days of invoice. Everything else is handled by our RMA desk directly with the brand.
      </PageHead>
      <section className="section">
        <div className="wrap">
          <div className="grid grid-4" style={{ marginBottom: 36 }}>
            {STEPS.map(([n, h, b]) => (
              <div className="sol-card" key={n}><span className="num">{n}</span><h3 style={{ margin: 0 }}>{h}</h3><p className="muted" style={{ margin: 0, fontSize: 14 }}>{b}</p></div>
            ))}
          </div>
          <div className="side-col">
            <div className="panel">
              <h2 style={{ fontSize: 22 }}>Raise an RMA</h2>
              <EnquiryForm type="RMA" desk="9252252525" showOrderRef submitLabel="Raise RMA"
                defaults={user ? { name: user.name, phone: user.phone, email: user.email, businessName: user.businessName } : {}}
                topics={["Dead on arrival (within 7 days)", "Warranty fault", "Physical / transit damage", "Wrong item received"]} />
            </div>
            <aside className="panel">
              <h3>At a glance</h3>
              <table className="specs"><tbody>
                <tr><th>DOA window</th><td>7 days from invoice</td></tr>
                <tr><th>Turnaround</th><td>3–5 working days</td></tr>
                <tr><th>Hardware service</th><td>73740 06422 · service@magnifyinggroup.com</td></tr>
                <tr><th>Not covered</th><td>Burn marks, physical damage, tampered serials, liquid damage</td></tr>
              </tbody></table>
              <p className="muted" style={{ fontSize: 13, marginTop: 12 }}>In the message, include the product serial number and a short description of the fault.</p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
