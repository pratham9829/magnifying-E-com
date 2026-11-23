import Link from "next/link";
import { redirect } from "next/navigation";
import PageHead from "@/components/PageHead";
import { getCurrentUser } from "@/lib/auth";
import DealerForm from "./DealerForm";

export const metadata = { title: "Become a dealer", description: "Apply for a Magnifying ECOM dealer account — GST-verified dealer pricing, bulk quotations and priority support.", alternates: { canonical: "/dealer-register" } };

export default async function DealerRegister() {
  const user = await getCurrentUser();
  if (user?.role === "DEALER" || (user && user.dealerStatus !== "NONE" && user.dealerStatus !== "REJECTED")) redirect("/dealer");
  return (
    <>
      <PageHead crumbs={[{ label: "Become a dealer" }]} eyebrow="Dealer programme" title="Open a dealer account">
        For retail shops, system integrators, CCTV installers and IT departments. GSTIN required — approval within one working day.
      </PageHead>
      <section className="section">
        <div className="wrap side-col">
          <div className="panel">
            {!user && <div className="notice notice-info" style={{ marginBottom: 16 }}>Already have a customer account? <Link href="/login?next=/dealer-register" style={{ fontWeight: 700, color: "var(--brand)" }}>Sign in</Link> and apply from it to keep your order history.</div>}
            <DealerForm user={user ? { name: user.name, email: user.email, phone: user.phone, businessName: user.businessName, gstin: user.gstin, city: user.city } : null} />
          </div>
          <aside className="panel">
            <h3>Dealer benefits</h3>
            <ul className="ticks" style={{ margin: 0 }}>
              <li>Dealer pricing shown on every product once approved</li>
              <li>Full GST input credit on every invoice</li>
              <li>Bulk ordering by SKU and Excel/CSV quotation uploads</li>
              <li>Quotation history and order tracking in one dashboard</li>
              <li>Same-day dispatch for orders before 4 PM</li>
              <li>In-house RMA — DOA replaced within 7 days</li>
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
