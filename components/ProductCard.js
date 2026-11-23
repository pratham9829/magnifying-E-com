"use client";

import Link from "next/link";
import ProductImage from "./ProductImage";
import Icon from "./Icon";
import { useStore } from "./StoreProvider";
import { rupee, hasPrice, savePct } from "@/lib/pricing";

export function StockBadge({ stock }) {
  if (stock > 10) return <span className="stock in">In stock</span>;
  if (stock > 0) return <span className="stock low">Only {stock} left</span>;
  return <span className="stock out">Out of stock · on order</span>;
}

export default function ProductCard({ product: p }) {
  const { cart, wishlist, compare } = useStore();
  const pct = savePct(p);
  const priced = hasPrice(p);
  const href = `/product/${p.slug}`;
  const wished = wishlist.has(p.slug);
  const comparing = compare.has(p.slug);

  return (
    <article className="pcard">
      {pct > 0 ? <span className="badge badge-save">-{pct}%</span>
        : p.isDealerPrice ? <span className="badge badge-dealer">Dealer price</span>
        : p.tags?.includes("new") ? <span className="badge badge-new">New</span> : null}
      <div className="pcard-tools">
        <button className={`icon-btn${wished ? " on" : ""}`} onClick={() => wishlist.toggle(p.slug, p)} aria-pressed={wished} aria-label={wished ? "Remove from wishlist" : "Add to wishlist"} title="Wishlist">
          <Icon name="heart" size={16} />
        </button>
        <button className={`icon-btn${comparing ? " on" : ""}`} style={comparing ? { color: "var(--brand)", background: "var(--brand-soft)", borderColor: "#bfdbfe" } : undefined} onClick={() => compare.toggle(p.slug, p)} aria-pressed={comparing} aria-label={comparing ? "Remove from compare" : "Add to compare"} title="Compare">
          <Icon name="compare" size={15} />
        </button>
      </div>
      <Link href={href} className="pcard-img" aria-label={p.name}>
        <ProductImage product={p} />
      </Link>
      <div className="pcard-body">
        <span className="pcard-brand">{p.brand} <span className="sku">{p.sku}</span></span>
        <Link href={href} className="pcard-name">{p.name}</Link>
        <StockBadge stock={p.stock} />
        <div className="pcard-price">
          {priced ? (
            <>
              <b>{rupee(p.price)}</b>
              {p.wasPrice > p.price && <s>{rupee(p.wasPrice)}</s>}
              {pct > 0 && <span className="off">{pct}% off</span>}
              <small>excl. GST{p.isDealerPrice ? " · your dealer rate" : ""}</small>
            </>
          ) : (
            <>
              <b className="poq">Price on request</b>
              <small>Best rate quoted within 30 min</small>
            </>
          )}
        </div>
      </div>
      <div className="pcard-foot">
        {priced && p.stock > 0 ? (
          <button className="btn btn-primary btn-sm" onClick={() => cart.add(p.slug, 1, p)}><Icon name="cart" size={15} /> Add to cart</button>
        ) : (
          <Link className="btn btn-primary btn-sm" href={`/quotation?item=${p.slug}`}><Icon name="file" size={15} /> Get quote</Link>
        )}
        {priced ? (
          <Link className="btn btn-outline btn-sm" href={`/quotation?item=${p.slug}&qty=10`} title="Request a bulk quotation">Bulk quote</Link>
        ) : (
          <Link className="btn btn-outline btn-sm" href={href}>Details</Link>
        )}
      </div>
    </article>
  );
}

export function ProductGrid({ products, cols = 4 }) {
  return <div className={`grid grid-${cols}`}>{products.map((p) => <ProductCard key={p.slug} product={p} />)}</div>;
}
