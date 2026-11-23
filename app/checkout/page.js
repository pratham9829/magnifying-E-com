import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { razorpayEnabled } from "@/lib/razorpay";
import CheckoutFlow from "./CheckoutFlow";
import { SITE } from "@/data/site";

export const metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  const addresses = user ? await prisma.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }) : [];
  return (
    <section className="section-sm">
      <div className="wrap">
        <h1 style={{ fontSize: "clamp(24px,3vw,34px)" }}>Secure checkout</h1>
        <CheckoutFlow
          user={user ? { name: user.name, email: user.email, phone: user.phone || "", businessName: user.businessName || "", gstin: user.gstin || "" } : null}
          addresses={addresses.map(({ id, label, name, phone, line1, line2, city, state, pincode }) => ({ id, label, name, phone, line1, line2: line2 || "", city, state, pincode }))}
          config={{ razorpay: razorpayEnabled(), cod: process.env.ENABLE_COD === "true", bank: SITE.bank }}
        />
      </div>
    </section>
  );
}
