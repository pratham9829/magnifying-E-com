import { notFound } from "next/navigation";
import Link from "next/link";
import { getAccessibleOrder } from "@/lib/order-access";
import { parseJSON } from "@/lib/db";
import { rupee, label } from "@/lib/pricing";
import { rupeesInWords } from "@/lib/words";
import { SITE, bankReady } from "@/data/site";
import PrintButton from "./PrintButton";

export const metadata = { title: "Invoice", robots: { index: false } };

export default async function InvoicePage({ params }) {
  const { number } = await params;
  const order = await getAccessibleOrder(number);
  if (!order) notFound();
  const bill = parseJSON(order.billing, {});
  const ship = parseJSON(order.shipping, {});
  const companyGstin = process.env.COMPANY_GSTIN || SITE.gstin || "";
  const isTax = !!companyGstin && (order.paymentStatus === "PAID" || order.status === "DELIVERED" || order.paymentStatus === "COD");
  const intra = (ship.state || "").toLowerCase() === "rajasthan";
  const taxable = order.subtotal + order.shippingFee;
  const half = Math.round(order.gstAmount / 2);

  const cell = { border: "1px solid #cbd5e1", padding: "7px 9px", fontSize: 13, textAlign: "left", verticalAlign: "top" };
  const right = { ...cell, textAlign: "right" };

  return (
    <section style={{ background: "#fff", padding: "28px 0 48px" }}>
      <div className="wrap" style={{ maxWidth: 900 }}>
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", marginBottom: 18, gap: 10, flexWrap: "wrap" }}>
          <Link href={`/order/${order.number}`} className="link-arrow">← Back to order</Link>
          <PrintButton />
        </div>
        {!companyGstin && <div className="notice notice-warn no-print" style={{ marginBottom: 14 }}>Company GSTIN is not configured (COMPANY_GSTIN), so this is issued as a proforma invoice.</div>}

        <div style={{ border: "1px solid #94a3b8", padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 20, borderBottom: "2px solid #101b35", paddingBottom: 14 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 22 }}>{SITE.legalName}</h2>
              <div style={{ fontSize: 13, lineHeight: 1.5 }}>Trading as {SITE.name}<br />{SITE.kota.address}<br />{SITE.counterPhone.label} · {SITE.email}{companyGstin && <><br /><b>GSTIN: {companyGstin}</b></>}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <h1 style={{ fontSize: 22, margin: 0 }}>{isTax ? "TAX INVOICE" : "PROFORMA INVOICE"}</h1>
              <div style={{ fontSize: 13, lineHeight: 1.6 }}>
                Invoice no: <b>{isTax ? `INV-${order.number}` : `PI-${order.number}`}</b><br />
                Order no: {order.number}<br />
                Date: {order.createdAt.toLocaleDateString("en-IN")}<br />
                Payment: {label(order.paymentStatus)}
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, margin: "14px 0", fontSize: 13, lineHeight: 1.55 }}>
            <div><b>Bill to</b><br />{order.businessName || bill.name}<br />{bill.line1}{bill.line2 ? `, ${bill.line2}` : ""}<br />{bill.city}, {bill.state} {bill.pincode}<br />Ph: {bill.phone}{order.gstin && <><br /><b>GSTIN: {order.gstin}</b></>}</div>
            <div><b>Ship to</b><br />{ship.name}<br />{ship.line1}{ship.line2 ? `, ${ship.line2}` : ""}<br />{ship.city}, {ship.state} {ship.pincode}<br />Place of supply: {ship.state}</div>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f1f5f9" }}>
                <th style={cell}>#</th><th style={cell}>Description</th><th style={cell}>HSN</th><th style={right}>Qty</th><th style={right}>Rate (₹)</th><th style={right}>Taxable value (₹)</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((i, idx) => (
                <tr key={i.id}><td style={cell}>{idx + 1}</td><td style={cell}>{i.name}<br /><small>SKU {i.sku}</small></td><td style={cell}>{i.hsn || "—"}</td><td style={right}>{i.qty}</td><td style={right}>{i.price.toLocaleString("en-IN")}</td><td style={right}>{(i.price * i.qty).toLocaleString("en-IN")}</td></tr>
              ))}
              {order.shippingFee > 0 && <tr><td style={cell}>{order.items.length + 1}</td><td style={cell}>Courier &amp; handling</td><td style={cell}>996812</td><td style={right}>1</td><td style={right}>{order.shippingFee}</td><td style={right}>{order.shippingFee}</td></tr>}
              <tr><td style={right} colSpan={5}><b>Total taxable value</b></td><td style={right}><b>{taxable.toLocaleString("en-IN")}</b></td></tr>
              {intra ? (
                <>
                  <tr><td style={right} colSpan={5}>CGST @ 9%</td><td style={right}>{half.toLocaleString("en-IN")}</td></tr>
                  <tr><td style={right} colSpan={5}>SGST @ 9%</td><td style={right}>{(order.gstAmount - half).toLocaleString("en-IN")}</td></tr>
                </>
              ) : (
                <tr><td style={right} colSpan={5}>IGST @ 18%</td><td style={right}>{order.gstAmount.toLocaleString("en-IN")}</td></tr>
              )}
              <tr style={{ background: "#f1f5f9" }}><td style={right} colSpan={5}><b>Invoice total</b></td><td style={right}><b>{rupee(order.total)}</b></td></tr>
            </tbody>
          </table>
          <p style={{ fontSize: 13, margin: "10px 0" }}><b>Amount in words:</b> {rupeesInWords(order.total)}</p>
          {order.discount > 0 && <p style={{ fontSize: 12.5, margin: "0 0 10px" }}>Includes promotional discount of {rupee(order.discount)} on listed prices.</p>}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 18, fontSize: 12.5 }}>
            <div><b>Bank details</b><br />{bankReady() ? <>{SITE.bank.beneficiary}<br />A/C {SITE.bank.account} · IFSC {SITE.bank.ifsc}{SITE.bank.branch && <><br />{SITE.bank.branch}</>}</> : <>Contact accounts: {SITE.accountsPhone.label} · {SITE.accountsEmail}</>}</div>
            <div style={{ textAlign: "right" }}>For {SITE.legalName}<br /><br /><br />Authorised signatory</div>
          </div>
          <p style={{ fontSize: 11.5, color: "#64748b", marginTop: 18, marginBottom: 0 }}>Goods once sold are subject to the returns &amp; warranty policy at {process.env.NEXT_PUBLIC_SITE_URL || ""}/returns-policy. This is a computer-generated document.</p>
        </div>
      </div>
    </section>
  );
}
