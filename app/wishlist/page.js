"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/components/StoreProvider";
import { hasPrice } from "@/lib/pricing";

export default function WishlistPage() {
  const { wishlist, cart, ready } = useStore();
  const movable = wishlist.items.filter((p) => hasPrice(p) && p.stock > 0);
  const moveAll = () => { movable.forEach((p) => { cart.add(p.slug, 1, p); wishlist.toggle(p.slug, p); }); };

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <nav className="crumbs"><Link href="/">Home</Link><span>/</span><span>Wishlist</span></nav>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "end" }}>
            <div><h1 style={{ fontSize: "clamp(26px,3.2vw,38px)" }}>Wishlist</h1><p>Saved products — synced to your account when you’re signed in.</p></div>
            {movable.length > 0 && <button className="btn btn-primary" onClick={moveAll}><Icon name="cart" size={16} /> Move {movable.length} to cart</button>}
          </div>
        </div>
      </section>
      <section className="section-sm">
        <div className="wrap">
          {!ready ? <div className="grid grid-4">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" style={{ height: 360 }} />)}</div>
            : wishlist.items.length ? (
              <div className="grid grid-4">
                {wishlist.items.map((p) => (
                  <div key={p.slug} style={{ display: "grid", gap: 8 }}>
                    <ProductCard product={p} />
                    {hasPrice(p) && p.stock > 0 && <button className="btn btn-outline btn-sm" onClick={() => { cart.add(p.slug, 1, p); wishlist.toggle(p.slug, p); }}>Move to cart</button>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty">
                <div className="ic"><Icon name="heart" size={26} /></div>
                <h3>Your wishlist is empty</h3>
                <p className="muted">Tap the heart on any product to save it for later.</p>
                <Link href="/categories" className="btn btn-primary">Browse products</Link>
              </div>
            )}
        </div>
      </section>
    </>
  );
}
