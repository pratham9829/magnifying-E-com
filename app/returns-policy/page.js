import Policy from "@/components/Policy";

export const metadata = { title: "Returns, refunds & warranty" };

export default function Page() {
  return (
    <Policy
      eyebrow="Returns, refunds & warranty"
      title="What happens if something isn't right"
      updated="25 September 2026"
      sections={[
        { h: "Dead on arrival (DOA)", p: [
          "Units that fail on first use are replaced from our counter stock within 7 days of invoice, subject to verification by the RMA desk. Keep the original box, accessories and invoice.",
        ] },
        { h: "Warranty claims", p: [
          "After the DOA window, warranty is as per the brand's terms. Our in-house RMA desk handles the claim with the brand — turnaround is typically 3–5 working days.",
        ] },
        { h: "Returns of unused stock", ul: [
          "Sealed, unused items may be returned within 7 days of invoice with prior approval from the sales desk.",
          "Opened software licences, consumables (toner, cartridges) and special-order items cannot be returned.",
          "Approved returns may carry a restocking charge, communicated before you send the item back.",
        ] },
        { h: "Wrong or short shipment", p: [
          "Report it to our logistics desk (73740 06439) within 48 hours of delivery with photos or the unboxing video. We correct it at our cost.",
        ] },
        { h: "Refunds", p: [
          "Approved refunds are issued to the original payment method or as a credit note against your dealer ledger within 7 working days of the returned item passing inspection. A GST credit note is issued for every refund.",
        ] },
        { h: "Not covered", ul: [
          "Physical, liquid or burn damage.",
          "Tampered, missing or mismatched serial numbers.",
          "Damage from incorrect installation or power surges.",
        ] },
      ]}
    />
  );
}
