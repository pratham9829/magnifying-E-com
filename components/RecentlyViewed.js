"use client";

import { useEffect } from "react";
import { useStore } from "./StoreProvider";
import ProductCard from "./ProductCard";

/** Records the current product as viewed (local history + popularity counter). */
export function ViewTracker({ product }) {
  const { recent } = useStore();
  useEffect(() => {
    recent.viewed(product);
    const key = `ms_viewed_${product.slug}`;
    try {
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        fetch("/api/products/view", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: product.slug }), keepalive: true }).catch(() => {});
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.slug]);
  return null;
}

export default function RecentlyViewed({ exclude, title = "Recently viewed" }) {
  const { recent, ready } = useStore();
  const items = recent.items.filter((p) => p.slug !== exclude).slice(0, 4);
  if (!ready || !items.length) return null;
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-head"><div><span className="eyebrow">Your history</span><h2>{title}</h2></div></div>
        <div className="grid grid-4">{items.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
      </div>
    </section>
  );
}
