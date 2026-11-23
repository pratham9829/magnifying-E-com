import Policy from "@/components/Policy";

export const metadata = { title: "Terms & conditions" };

export default function Page() {
  return (
    <Policy
      eyebrow="Terms & conditions"
      title="Terms of trade"
      updated="25 September 2026"
      sections={[
        { h: "Who we sell to", p: [
          "Magnifying ECOM is a business-to-business distributor. Dealer pricing is offered to GST-registered businesses. Retail buyers may purchase at the published price.",
        ] },
        { h: "Prices", ul: [
          "All prices on this site are in Indian Rupees and exclude 18% GST unless stated otherwise.",
          "Prices and stock change daily. The price on your confirmed quotation or invoice is final.",
          "Slab pricing applies per order line, based on quantity.",
        ] },
        { h: "Orders and payment", ul: [
          "An order is confirmed once the sales desk confirms stock and payment or credit limit is in place.",
          "Payment by NEFT / RTGS / UPI to the account shown on the site, or against an approved dealer credit limit.",
          "Cheque payments are dispatched after the amount is realised.",
        ] },
        { h: "Delivery", p: ["Delivery terms are set out in the Shipping & delivery policy."] },
        { h: "Warranty", p: [
          "Products carry the manufacturer's warranty. Our liability is limited to repair, replacement or refund of the product's invoice value.",
        ] },
        { h: "Governing law", p: ["These terms are governed by the laws of India. Courts in Jaipur, Rajasthan have exclusive jurisdiction."] },
      ]}
    />
  );
}
