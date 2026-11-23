import Policy from "@/components/Policy";
import { SITE } from "@/data/site";

export const metadata = { title: "Privacy policy" };

export default function Page() {
  return (
    <Policy
      eyebrow="Privacy policy"
      title="How we handle your information"
      updated="25 September 2026"
      sections={[
        { h: "What we collect", ul: [
          "Contact details you give us: name, firm, mobile, email, address and GSTIN.",
          "Order, quotation and RMA history needed to serve your account.",
          "Basic technical data (browser, pages visited) to keep the site working.",
        ] },
        { h: "How we use it", ul: [
          "To quote, invoice, dispatch and support your orders.",
          "To send order updates and, if you ask for it, the daily price sheet on WhatsApp.",
          "To meet GST and accounting obligations.",
        ] },
        { h: "Sharing", p: [
          "We share details only with courier partners (for delivery), brands (for warranty claims) and authorities where the law requires it. We do not sell your data.",
        ] },
        { h: "Cart data", p: [
          "Your cart is stored in your own browser so it survives a page refresh. It is not sent to us until you place an order.",
        ] },
        { h: "Your choices", p: [
          `Ask us at ${SITE.email} to see, correct or delete your information, or to stop WhatsApp updates.`,
        ] },
      ]}
    />
  );
}
