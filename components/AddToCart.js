"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Icon from "./Icon";
import { useStore } from "./StoreProvider";
import { hasPrice, rupee } from "@/lib/pricing";
import { waLink, SITE } from "@/data/site";

function Qty({ qty, setQty, max = 999 }) {
  return (
    <div className="qty">
      <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
      <input type="number" min="1" max={max} value={qty} aria-label="Quantity" onChange={(e) => setQty(Math.max(1, Math.min(max, parseInt(e.target.value) || 1)))} />
      <button type="button" onClick={() => setQty(Math.min(max, qty + 1))} aria-label="Increase quantity">+</button>
    </div>
  );
}

/** Purchase box on the product page. */
export function BuyBox({ product: p }) {
  const router = useRouter();
  const { cart, wishlist, compare } = useStore();
  const [qty, setQty] = useState(1);
  const priced = hasPrice(p);
  const canBuy = priced && p.stock > 0;
  const wished = wishlist.has(p.slug);
  const comparing = compare.has(p.slug);
  const msg = `Hi, I need ${qty} × ${p.name} (${p.sku}). Please share your best rate and stock.`;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
        <Qty qty={qty} setQty={setQty} max={canBuy ? Math.max(1, p.stock) : 999} />
        {priced && <span className="muted" style={{ fontSize: 13.5 }}>Total {rupee(p.price * qty)} + GST</span>}
        {canBuy && qty > p.stock && <span className="stock low">Only {p.stock} in stock</span>}
      </div>

      <div className="buy-row">
        <button type="button" className={canBuy ? "btn btn-outline" : "btn btn-primary"} onClick={() => cart.add(p.slug, qty, p)}><Icon name="cart" size={17} /> Add to cart</button>
        {canBuy ? (
          <button type="button" className="btn btn-primary" onClick={() => { cart.add(p.slug, qty, p); router.push("/checkout"); }}>Buy now</button>
        ) : (
          <a className="btn btn-wa" href={waLink(SITE.whatsappSales.num, msg)} target="_blank" rel="noopener"><Icon name="whatsapp" size={17} /> Get best price</a>
        )}
      </div>
      {!canBuy && (
        <p className="muted" style={{ fontSize: 13, margin: "-4px 0 12px" }}>
          {priced ? "Currently out of stock" : "Price on request"} — add it to your cart and we’ll quote it with the rest of your order.
        </p>
      )}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Link className="btn btn-outline btn-sm" href={`/quotation?item=${p.slug}&qty=${Math.max(qty, canBuy ? 10 : 1)}`}><Icon name="file" size={15} /> {canBuy ? "Bulk quotation" : "Request quotation"}</Link>
        <button type="button" className={`btn btn-outline btn-sm`} onClick={() => wishlist.toggle(p.slug, p)} aria-pressed={wished} style={wished ? { color: "var(--red)", borderColor: "#fecaca" } : undefined}>
          <Icon name="heart" size={15} /> {wished ? "Saved" : "Wishlist"}
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => compare.toggle(p.slug, p)} aria-pressed={comparing} style={comparing ? { color: "var(--brand)", borderColor: "#bfdbfe" } : undefined}>
          <Icon name="compare" size={14} /> {comparing ? "Comparing" : "Compare"}
        </button>
        {canBuy && <a className="btn btn-outline btn-sm" href={waLink(SITE.whatsappSales.num, msg)} target="_blank" rel="noopener"><Icon name="whatsapp" size={15} /> Ask on WhatsApp</a>}
      </div>
    </div>
  );
}
