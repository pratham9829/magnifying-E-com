"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import ProductImage from "@/components/ProductImage";
import { useStore } from "@/components/StoreProvider";
import { STATES } from "@/app/account/addresses/AddressForm";
import { placeOrder } from "@/app/actions/checkout";
import { computeTotals, DELIVERY_METHODS, hasPrice, rupee } from "@/lib/pricing";
import { openRazorpay } from "./razorpay-client";

const STEPS = ["Account", "Billing", "Shipping", "Review", "Payment"];
const blank = { name: "", phone: "", line1: "", line2: "", city: "", state: "Rajasthan", pincode: "" };

const addrErrors = (a) => {
  const e = {};
  if (a.name.trim().length < 2) e.name = "Enter the contact name";
  if (!/^[6-9]\d{9}$/.test(a.phone.trim())) e.phone = "Enter a valid 10-digit mobile";
  if (a.line1.trim().length < 4) e.line1 = "Enter the address";
  if (a.city.trim().length < 2) e.city = "Enter the city";
  if (!a.state) e.state = "Select the state";
  if (!/^\d{6}$/.test(a.pincode.trim())) e.pincode = "Enter a 6-digit PIN code";
  return e;
};

function AddressFields({ value, onChange, errors = {}, prefix }) {
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.value });
  const F = ({ k, label, ...rest }) => (
    <div className={`field${errors[k] ? " invalid" : ""}`}>
      <label htmlFor={`${prefix}-${k}`}>{label}</label>
      <input id={`${prefix}-${k}`} value={value[k]} onChange={set(k)} aria-invalid={!!errors[k]} {...rest} />
      {errors[k] && <div className="err">{errors[k]}</div>}
    </div>
  );
  return (
    <div className="form">
      <div className="form-row">{F({ k: "name", label: "Contact name *", autoComplete: "name" })}{F({ k: "phone", label: "Mobile *", inputMode: "numeric", maxLength: 10, autoComplete: "tel-national" })}</div>
      {F({ k: "line1", label: "Address line 1 *", placeholder: "Shop / building, street", autoComplete: "address-line1" })}
      {F({ k: "line2", label: "Address line 2", placeholder: "Area, landmark (optional)", autoComplete: "address-line2" })}
      <div className="form-row-3">
        {F({ k: "city", label: "City *", autoComplete: "address-level2" })}
        <div className={`field${errors.state ? " invalid" : ""}`}>
          <label htmlFor={`${prefix}-state`}>State *</label>
          <select id={`${prefix}-state`} value={value.state} onChange={set("state")}>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
        </div>
        {F({ k: "pincode", label: "PIN code *", inputMode: "numeric", maxLength: 6, autoComplete: "postal-code" })}
      </div>
    </div>
  );
}

export default function CheckoutFlow({ user, addresses, config }) {
  const router = useRouter();
  const { cart, ready } = useStore();
  const [step, setStep] = useState(user ? 1 : 0);
  const [contact, setContact] = useState({ email: user?.email || "", phone: user?.phone || "", businessName: user?.businessName || "", gstin: user?.gstin || "" });
  const def = addresses[0];
  const [billing, setBilling] = useState(def ? { ...blank, ...def } : { ...blank, name: user?.name || "", phone: user?.phone || "" });
  const [sameShip, setSameShip] = useState(true);
  const [shipping, setShipping] = useState({ ...blank });
  const [method, setMethod] = useState("courier");
  const [payment, setPayment] = useState(config.razorpay ? "RAZORPAY" : "BANK_TRANSFER");
  const [notes, setNotes] = useState("");
  const [saveAddr, setSaveAddr] = useState(!addresses.length);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");

  const lines = cart.lines.filter((l) => hasPrice(l.product) && l.product.stock > 0);
  const skipped = cart.lines.length - lines.length;
  const totals = useMemo(() => computeTotals(lines.map((l) => ({ price: l.product.price, qty: l.qty, wasPrice: l.product.isDealerPrice ? null : l.product.wasPrice })), method), [lines, method]);
  const ship = sameShip ? billing : shipping;

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);

  if (!ready) return <div className="skeleton" style={{ height: 320 }} />;
  if (!lines.length) {
    return (
      <div className="empty">
        <h3>Nothing to check out</h3>
        <p className="muted">{skipped ? "Your cart only has items that need a quote (price on request or out of stock). Request a quotation from your cart." : "Your cart is empty."}</p>
        <Link href={skipped ? "/cart" : "/categories"} className="btn btn-primary">{skipped ? "Back to cart" : "Continue shopping"}</Link>
      </div>
    );
  }

  const next = () => {
    let e = {};
    if (step === 0) {
      if (!/^\S+@\S+\.\S+$/.test(contact.email)) e.email = "Enter a valid email";
      if (!/^[6-9]\d{9}$/.test(contact.phone)) e.phone = "Enter a valid 10-digit mobile";
    }
    if (step === 1) {
      e = addrErrors(billing);
      if (contact.gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(contact.gstin.toUpperCase())) e.gstin = "Enter a valid 15-character GSTIN";
      if (!contact.phone && /^[6-9]\d{9}$/.test(billing.phone)) setContact((c) => ({ ...c, phone: billing.phone }));
    }
    if (step === 2 && !sameShip) e = addrErrors(shipping);
    setErrors(e);
    if (!Object.keys(e).length) setStep((s) => s + 1);
  };

  const submit = async () => {
    setBusy(true); setServerError("");
    const res = await placeOrder({
      email: contact.email, phone: contact.phone || billing.phone, businessName: contact.businessName, gstin: contact.gstin.toUpperCase(),
      billing, shipping: ship, deliveryMethod: method, paymentMethod: payment, notes, saveAddress: saveAddr,
      items: lines.map((l) => ({ slug: l.slug, qty: l.qty })),
    }).catch(() => ({ error: "Network error — please try again." }));
    if (!res?.ok) { setBusy(false); setServerError(res?.error || "Could not place the order."); if (res?.fieldErrors) setErrors(res.fieldErrors); return; }
    // Order exists now — remove purchased lines from the cart.
    lines.forEach((l) => cart.remove(l.slug));
    if (res.razorpay) {
      openRazorpay(res.razorpay, {
        onSuccess: () => router.push(`/order/${res.number}?paid=1`),
        onDismiss: () => router.push(`/order/${res.number}`),
        onError: (msg) => router.push(`/order/${res.number}?payerr=${encodeURIComponent(msg)}`),
      });
      return;
    }
    router.push(`/order/${res.number}${res.paymentError ? `?payerr=${encodeURIComponent(res.paymentError)}` : ""}`);
  };

  return (
    <>
      <ol className="steps" aria-label="Checkout progress" style={{ listStyle: "none", padding: 0 }}>
        {STEPS.map((s, i) => (
          <li key={s} className={`step${i < step ? " done" : i === step ? " on" : ""}`}>
            <i>{i < step ? <Icon name="check" size={14} stroke={3} /> : i + 1}</i><span>{s}</span>
          </li>
        ))}
      </ol>

      <div className="cart">
        <div className="panel">
          {serverError && <div className="notice notice-err" role="alert" style={{ marginBottom: 16 }}>{serverError}</div>}

          {step === 0 && (
            <div className="form">
              <h2 style={{ fontSize: 20 }}>Sign in or continue as guest</h2>
              <div className="notice notice-info">Have an account? <Link href="/login?next=/checkout" style={{ fontWeight: 700, color: "var(--brand)" }}>Sign in</Link> to use saved addresses, dealer pricing and order history. Or continue as a guest below.</div>
              <div className="form-row">
                <div className={`field${errors.email ? " invalid" : ""}`}><label htmlFor="c-email">Email *</label><input id="c-email" type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} autoComplete="email" />{errors.email && <div className="err">{errors.email}</div>}</div>
                <div className={`field${errors.phone ? " invalid" : ""}`}><label htmlFor="c-phone">Mobile *</label><input id="c-phone" inputMode="numeric" maxLength={10} value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} autoComplete="tel-national" />{errors.phone && <div className="err">{errors.phone}</div>}</div>
              </div>
              <p className="muted" style={{ fontSize: 13, margin: 0 }}>We’ll send the order confirmation and tracking details here.</p>
            </div>
          )}

          {step === 1 && (
            <div className="form">
              <h2 style={{ fontSize: 20 }}>Billing address</h2>
              {addresses.length > 0 && (
                <div className="chips">
                  {addresses.map((a) => <button key={a.id} type="button" className="chip" style={{ cursor: "pointer", padding: "6px 12px" }} onClick={() => setBilling({ ...blank, ...a })}>{a.label}: {a.city}</button>)}
                </div>
              )}
              <AddressFields value={billing} onChange={setBilling} errors={errors} prefix="b" />
              <h3 style={{ fontSize: 16, marginTop: 8 }}>Business details (for GST invoice)</h3>
              <div className="form-row">
                <div className="field"><label htmlFor="c-biz">Business name</label><input id="c-biz" value={contact.businessName} onChange={(e) => setContact({ ...contact, businessName: e.target.value })} autoComplete="organization" /></div>
                <div className={`field${errors.gstin ? " invalid" : ""}`}><label htmlFor="c-gst">GSTIN</label><input id="c-gst" maxLength={15} value={contact.gstin} onChange={(e) => setContact({ ...contact, gstin: e.target.value.toUpperCase() })} />{errors.gstin ? <div className="err">{errors.gstin}</div> : <div className="hint">Optional — claim input tax credit</div>}</div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="form">
              <h2 style={{ fontSize: 20 }}>Shipping</h2>
              <label className="check"><input type="checkbox" checked={sameShip} onChange={(e) => setSameShip(e.target.checked)} /> Ship to the billing address</label>
              {!sameShip && <AddressFields value={shipping} onChange={setShipping} errors={errors} prefix="s" />}
              <h3 style={{ fontSize: 16, marginTop: 6 }}>Delivery method</h3>
              {DELIVERY_METHODS.map((m) => (
                <label key={m.id} className={`pay-opt${method === m.id ? " on" : ""}`}>
                  <input type="radio" name="dm" checked={method === m.id} onChange={() => setMethod(m.id)} />
                  <span style={{ flex: 1 }}><b>{m.label}</b><br /><small className="muted">{m.note}</small></span>
                  <b>{m.fee ? rupee(m.fee) : "Free"}</b>
                </label>
              ))}
              {user && !addresses.length && <label className="check"><input type="checkbox" checked={saveAddr} onChange={(e) => setSaveAddr(e.target.checked)} /> Save this address to my account</label>}
            </div>
          )}

          {step === 3 && (
            <div className="form">
              <h2 style={{ fontSize: 20 }}>Review your order</h2>
              <div className="grid grid-2">
                <div className="panel" style={{ padding: 16 }}><b>Billing</b><p style={{ margin: "6px 0 0", fontSize: 14 }}>{billing.name} · {billing.phone}<br />{billing.line1}{billing.line2 ? `, ${billing.line2}` : ""}<br />{billing.city}, {billing.state} {billing.pincode}{contact.gstin && <><br />GSTIN {contact.gstin}</>}</p><button className="linkbtn" onClick={() => setStep(1)}>Edit</button></div>
                <div className="panel" style={{ padding: 16 }}><b>Shipping</b><p style={{ margin: "6px 0 0", fontSize: 14 }}>{ship.name} · {ship.phone}<br />{ship.line1}{ship.line2 ? `, ${ship.line2}` : ""}<br />{ship.city}, {ship.state} {ship.pincode}<br /><span className="muted">{DELIVERY_METHODS.find((m) => m.id === method)?.label}</span></p><button className="linkbtn" onClick={() => setStep(2)}>Edit</button></div>
              </div>
              {lines.map((l) => (
                <div key={l.slug} style={{ display: "flex", gap: 12, alignItems: "center", borderBottom: "1px solid var(--line)", paddingBottom: 10 }}>
                  <span style={{ width: 56, height: 56, flexShrink: 0, border: "1px solid var(--line)", borderRadius: 8, padding: 4 }}><ProductImage product={l.product} /></span>
                  <span style={{ flex: 1, fontSize: 14 }}>{l.product.name}<br /><small className="muted">{l.qty} × {rupee(l.product.price)}</small></span>
                  <b>{rupee(l.qty * l.product.price)}</b>
                </div>
              ))}
              {skipped > 0 && <div className="notice notice-warn" style={{ fontSize: 13 }}>{skipped} item{skipped > 1 ? "s that need" : " that needs"} a quote (price on request or out of stock) will stay in your cart for a separate quotation.</div>}
              <div className="field"><label htmlFor="notes">Order notes (optional)</label><textarea id="notes" rows={3} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Delivery instructions, PO number…" /></div>
            </div>
          )}

          {step === 4 && (
            <div className="form">
              <h2 style={{ fontSize: 20 }}>Payment method</h2>
              <label className={`pay-opt${payment === "RAZORPAY" ? " on" : ""}${config.razorpay ? "" : " disabled"}`}>
                <input type="radio" name="pm" disabled={!config.razorpay} checked={payment === "RAZORPAY"} onChange={() => setPayment("RAZORPAY")} />
                <span style={{ flex: 1 }}>
                  <b><Icon name="card" size={16} /> UPI, cards &amp; net banking</b><br />
                  <small className="muted">{config.razorpay ? "Pay securely via Razorpay. Card details never touch our servers." : "Online payment is being set up — please use bank transfer for now."}</small>
                </span>
              </label>
              <label className={`pay-opt${payment === "BANK_TRANSFER" ? " on" : ""}`}>
                <input type="radio" name="pm" checked={payment === "BANK_TRANSFER"} onChange={() => setPayment("BANK_TRANSFER")} />
                <span style={{ flex: 1 }}>
                  <b><Icon name="bank" size={16} /> Bank transfer (NEFT / RTGS / IMPS)</b><br />
                  <small className="muted">{config.bank.account ? <>Pay to {config.bank.beneficiary} · A/C {config.bank.account} · IFSC {config.bank.ifsc}.</> : <>Our accounts desk shares the bank details with your order confirmation.</>} Dispatch after payment is received.</small>
                </span>
              </label>
              {config.cod && (
                <label className={`pay-opt${payment === "COD" ? " on" : ""}`}>
                  <input type="radio" name="pm" checked={payment === "COD"} onChange={() => setPayment("COD")} />
                  <span style={{ flex: 1 }}><b><Icon name="cash" size={16} /> Cash on delivery</b><br /><small className="muted">Pay when your order arrives.</small></span>
                </label>
              )}
              <p className="muted" style={{ fontSize: 12.5, margin: 0 }}>By placing the order you agree to our <Link href="/terms" style={{ color: "var(--brand)" }}>terms</Link> and <Link href="/returns-policy" style={{ color: "var(--brand)" }}>returns policy</Link>.</p>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginTop: 22, flexWrap: "wrap" }}>
            {step > (user ? 1 : 0) ? <button className="btn btn-outline" onClick={() => setStep((s) => s - 1)} disabled={busy}>← Back</button> : <Link href="/cart" className="btn btn-outline">← Back to cart</Link>}
            {step < 4 ? (
              <button className="btn btn-primary" onClick={next}>Continue →</button>
            ) : (
              <button className="btn btn-primary" onClick={submit} disabled={busy} aria-busy={busy}>
                {busy ? <><span className="spinner" /> Placing order…</> : <><Icon name="lock" size={16} /> {payment === "RAZORPAY" ? `Pay ${rupee(totals.total)}` : `Place order · ${rupee(totals.total)}`}</>}
              </button>
            )}
          </div>
        </div>

        <aside className="panel sticky-side">
          <h3>Order summary</h3>
          {lines.map((l) => (
            <div key={l.slug} className="summary-row" style={{ gap: 10 }}><span style={{ fontSize: 13.5 }}>{l.qty} × {l.product.name.length > 38 ? l.product.name.slice(0, 36) + "…" : l.product.name}</span><span>{rupee(l.qty * l.product.price)}</span></div>
          ))}
          <hr style={{ border: 0, borderTop: "1px solid var(--line)" }} />
          <div className="summary-row"><span>Subtotal</span><span>{rupee(totals.subtotal)}</span></div>
          {totals.discount > 0 && <div className="summary-row"><span>Discount included</span><span className="neg">− {rupee(totals.discount)}</span></div>}
          <div className="summary-row"><span>Delivery</span><span>{totals.shippingFee ? rupee(totals.shippingFee) : "Free"}</span></div>
          <div className="summary-row"><span>GST (18%)</span><span>{rupee(totals.gstAmount)}</span></div>
          <div className="summary-row total"><span>Total</span><span>{rupee(totals.total)}</span></div>
          <p className="muted" style={{ fontSize: 12.5, marginBottom: 0 }}>Final amounts are confirmed by our server against live prices and stock when you place the order.</p>
        </aside>
      </div>
    </>
  );
}
