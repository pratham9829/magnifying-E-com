import Policy from "@/components/Policy";

export const metadata = { title: "Shipping & delivery policy" };

export default function Page() {
  return (
    <Policy
      eyebrow="Shipping & delivery policy"
      title="How and when your order reaches you"
      updated="25 September 2026"
      sections={[
        { h: "Delivery options", ul: [
          "Counter pickup — free. Ready in about 2 hours at our Kota counter (349, Shopping Center, Near Jain Mandir). Bring your order number and photo ID or your firm's letterhead.",
          "Same-day Kota delivery — free. Orders confirmed before 4 PM are delivered by 9 PM the same day.",
          "Pan-India courier — ₹340 per order. Heavier or bulk consignments are quoted by the dispatch desk. Rajasthan: next working day. Metros: 2–3 working days. Other locations: 3–6 working days.",
        ] },
        { h: "Dispatch cut-off: 4 PM", p: [
          "An order is confirmed once stock is confirmed by the sales desk and payment (or your dealer credit limit) is in place.",
          "Orders confirmed after 4 PM, or on Sundays and public holidays, leave the next working day. Cheque and NEFT orders are dispatched after the amount is realised, unless a standing credit limit is on file.",
        ] },
        { h: "Tracking", p: [
          "The dispatch desk sends the courier name and docket number on WhatsApp. You can also use the Track order page with your order number and mobile number.",
        ] },
        { h: "When the parcel arrives", ul: [
          "Check the outer box before signing.",
          "If the box is torn, wet or re-taped, write “received damaged” on the courier slip.",
          "Record an unboxing video for high-value items.",
          "Report transit damage or short shipment to our logistics desk (73740 06439) within 48 hours.",
        ] },
        { h: "Transit insurance", p: [
          "Courier consignments are insured up to the invoice value. We handle the claim with the courier — you are not left chasing it.",
        ] },
      ]}
    />
  );
}
