"use client";

import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import ProductImage from "@/components/ProductImage";
import { useStore } from "@/components/StoreProvider";
import { computeTotals, DELIVERY_METHODS, hasPrice, rupee } from "@/lib/pricing";

export default function CartPage() {
  const { cart, wishlist, ready } = useStore();
  const [method, setMethod] = useState("courier");
  // Payable now = has a price and is in stock. Everything else is quoted by the desk.
  const payable = (p) => hasPrice(p) && p.stock > 0;
  const priced = cart.lines.filter((l) => payable(l.product));
  const quoteOnly = cart.lines.filter((l) => !payable(l.product));
  const totals = computeTotals(priced.map((l) => ({ price: l.product.price, qty: l.qty, wasPrice: l.product.isDealerPrice ? null : l.product.wasPrice })), method);
  const overStock = priced.filter((l) => l.qty > l.product.stock);

  const moveToWishlist = (l) => { if (!wishlist.has(l.slug)) wishlist.toggle(l.slug, l.product); cart.remove(l.slug); };
  const quoteLink = `/quotation?items=${encodeURIComponent(quoteOnly.map((l) => `${l.qty} x ${l.product.name} (${l.product.sku})`).join("\n"))}`;

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <nav className="crumbs"><Link href="/">Home</Link><span>/</span><span>Cart</span></nav>
          <h1 style={{ fontSize: "clamp(26px,3.2vw,38px)" }}>Shopping cart</h1>
          <p>{cart.count ? `${cart.count} item${cart.count > 1 ? "s" : ""} · prices exclude GST until checkout` : "Your cart is saved on this device and to your account when signed in."}</p>
        </div>
      </section>
      <section className="section-sm">
        <div className="wrap">
          {!ready ? (
            <div className="cart"><div className="skeleton" style={{ height: 260 }} /><div className="skeleton" style={{ height: 260 }} /></div>
          ) : !cart.lines.length ? (
            <div className="empty">
              <div className="ic"><Icon name="cart" size={26} /></div>
              <h3>Your cart is empty</h3>
              <p className="muted">Browse categories or send a bulk requirement for a consolidated quote.</p>
              <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                <Link href="/categories" className="btn btn-primary">Continue shopping</Link>
                {wishlist.slugs.length > 0 && <Link href="/wishlist" className="btn btn-outline">View wishlist ({wishlist.slugs.length})</Link>}
              </div>
            </div>
          ) : (
            <div className="cart">
              <div style={{ display: "grid", gap: 20 }}>
                {priced.length > 0 && (
                  <div className="panel" style={{ padding: 0 }}>
                    {priced.map((l) => <Line key={l.slug} l={l} cart={cart} onSave={() => moveToWishlist(l)} />)}
                  </div>
                )}
                {quoteOnly.length > 0 && (
                  <div className="panel" style={{ padding: 0 }}>
                    <div style={{ padding: "16px 18px", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                      <div><b>Items to be quoted</b><div className="muted" style={{ fontSize: 13 }}>Price-on-request or out-of-stock items — the desk confirms price and availability before payment.</div></div>
                      <Link href={quoteLink} className="btn btn-primary btn-sm"><Icon name="file" size={15} /> Request quote for these</Link>
                    </div>
                    {quoteOnly.map((l) => <Line key={l.slug} l={l} cart={cart} onSave={() => moveToWishlist(l)} />)}
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                  <Link href="/categories" className="link-arrow">← Continue shopping</Link>
                  <button className="linkbtn danger" onClick={cart.clear}>Clear cart</button>
                </div>
              </div>

              <aside className="panel sticky-side">
                <h3>Order summary</h3>
                <div className="field" style={{ margin: "10px 0 6px" }}>
                  <label htmlFor="ship">Delivery</label>
                  <select id="ship" value={method} onChange={(e) => setMethod(e.target.value)}>
                    {DELIVERY_METHODS.map((m) => <option key={m.id} value={m.id}>{m.label} {m.fee ? `(${rupee(m.fee)})` : "(free)"}</option>)}
                  </select>
                </div>
                <div className="summary-row"><span>Subtotal ({priced.reduce((s, l) => s + l.qty, 0)} items)</span><span>{rupee(totals.subtotal)}</span></div>
                {totals.discount > 0 && <div className="summary-row"><span>You save</span><span className="neg">− {rupee(totals.discount)}</span></div>}
                <div className="summary-row"><span>Delivery</span><span>{totals.shippingFee ? rupee(totals.shippingFee) : "Free"}</span></div>
                <div className="summary-row"><span>GST (18%)</span><span>{rupee(totals.gstAmount)}</span></div>
                <div className="summary-row total"><span>Total</span><span>{rupee(totals.total)}</span></div>
                {overStock.length > 0 && <div className="notice notice-warn" style={{ marginTop: 10, fontSize: 13 }}>Reduce quantities to available stock before checkout.</div>}
                {priced.length ? (
                  overStock.length ? <button className="btn btn-primary btn-block" style={{ marginTop: 16 }} disabled>Proceed to checkout</button>
                    : <Link href="/checkout" className="btn btn-primary btn-block" style={{ marginTop: 16 }}><Icon name="lock" size={16} /> Proceed to checkout</Link>
                ) : (
                  <Link href={quoteLink} className="btn btn-primary btn-block" style={{ marginTop: 16 }}>Request a quotation</Link>
                )}
                <p className="muted" style={{ fontSize: 12.5, marginTop: 12, marginBottom: 0 }}>GST invoice with your GSTIN · secure payment · same-day dispatch before 4 PM.</p>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function Line({ l, cart, onSave }) {
  const p = l.product;
  return (
    <div className="cart-line">
      <Link href={`/product/${l.slug}`} className="thumb"><ProductImage product={p} /></Link>
      <div style={{ minWidth: 0 }}>
        <span className="pcard-brand">{p.brand} <span className="sku">{p.sku}</span></span>
        <Link href={`/product/${l.slug}`} style={{ display: "block", fontWeight: 600, color: "var(--ink)" }}>{p.name}</Link>
        <span className="muted" style={{ fontSize: 13 }}>
          {hasPrice(p) ? `${rupee(p.price)} each + GST${p.isDealerPrice ? " · dealer rate" : ""}${p.stock <= 0 ? " · out of stock" : ""}` : "Price on request"}
          {hasPrice(p) && p.stock > 0 && l.qty > p.stock && <b style={{ color: "var(--amber)" }}> · only {p.stock} in stock</b>}
        </span>
        <div style={{ display: "flex", gap: 16, alignItems: "center", marginTop: 8, flexWrap: "wrap" }}>
          <div className="qty" style={{ transform: "scale(.92)", transformOrigin: "left" }}>
            <button onClick={() => cart.setQty(l.slug, l.qty - 1)} aria-label="Decrease">−</button>
            <input type="number" value={l.qty} min="1" aria-label="Quantity" onChange={(e) => cart.setQty(l.slug, Math.max(1, parseInt(e.target.value) || 1))} />
            <button onClick={() => cart.setQty(l.slug, l.qty + 1)} aria-label="Increase">+</button>
          </div>
          <button className="linkbtn" onClick={onSave}>Save for later</button>
          <button className="linkbtn danger" onClick={() => cart.remove(l.slug)}>Remove</button>
        </div>
      </div>
      <b style={{ fontFamily: "var(--display)", fontSize: 18, color: "var(--ink)", whiteSpace: "nowrap" }}>{hasPrice(p) && p.stock > 0 ? rupee(p.price * l.qty) : "Quote"}</b>
    </div>
  );
}
