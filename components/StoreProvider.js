"use client";

// Cart, wishlist, compare and recently-viewed state.
// Guests: persisted in localStorage. Signed-in users: also synced to the database
// (/api/cart, /api/wishlist) so it survives refreshes, devices and re-login.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { hasPrice } from "@/lib/pricing";

const Ctx = createContext(null);
const KEY = "ms_store_v2";
const MAX_COMPARE = 4;

const readLocal = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
};
const writeLocal = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };

export function StoreProvider({ userId, children }) {
  const [cart, setCart] = useState([]);       // [{ slug, qty }]
  const [wish, setWish] = useState([]);       // [slug]
  const [compare, setCompare] = useState([]); // [slug]
  const [recent, setRecent] = useState([]);   // [slug]
  const [products, setProducts] = useState({}); // slug -> card
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState(null);
  const syncTimer = useRef(null);

  // ---- initial load + merge guest data into account ----
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let local = readLocal();
      if (local.owner && local.owner !== userId) local = { compare: local.compare, recent: local.recent }; // signed out / switched user
      let c = local.cart || [], w = local.wish || [];
      if (userId) {
        try {
          const [rc, rw] = await Promise.all([fetch("/api/cart").then((r) => r.json()), fetch("/api/wishlist").then((r) => r.json())]);
          const merged = new Map((rc.items || []).map((i) => [i.slug, i.qty]));
          if (local.owner !== userId) for (const i of c) merged.set(i.slug, Math.max(merged.get(i.slug) || 0, i.qty));
          c = [...merged].map(([slug, qty]) => ({ slug, qty }));
          w = [...new Set([...(rw.slugs || []), ...(local.owner !== userId ? w : [])])];
          if (local.owner !== userId && (local.cart?.length || local.wish?.length)) {
            await Promise.all([
              fetch("/api/cart", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: c }) }),
              fetch("/api/wishlist", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slugs: w }) }),
            ]);
          }
        } catch {}
      }
      if (cancelled) return;
      setCart(c); setWish(w); setCompare(local.compare || []); setRecent(local.recent || []);
      setReady(true);
    })();
    return () => { cancelled = true; };
  }, [userId]);

  // ---- persist locally + debounced server sync ----
  const first = useRef(true);
  useEffect(() => {
    if (!ready) return;
    writeLocal({ owner: userId || null, cart, wish, compare, recent });
    if (first.current) { first.current = false; return; }
    if (!userId) return;
    clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      fetch("/api/cart", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: cart }) }).catch(() => {});
      fetch("/api/wishlist", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slugs: wish }) }).catch(() => {});
    }, 400);
  }, [cart, wish, compare, recent, ready, userId]);

  // ---- fetch product cards for any slug we don't know yet ----
  const allSlugs = useMemo(() => [...new Set([...cart.map((i) => i.slug), ...wish, ...compare, ...recent])], [cart, wish, compare, recent]);
  useEffect(() => {
    const missing = allSlugs.filter((s) => !products[s]);
    if (!missing.length) return;
    fetch(`/api/products/lookup?slugs=${encodeURIComponent(missing.join(","))}`)
      .then((r) => r.json())
      .then((d) => {
        const found = d.products || {};
        setProducts((p) => ({ ...p, ...found }));
        // drop items whose product was removed
        const gone = missing.filter((s) => !found[s]);
        if (gone.length) {
          setCart((c) => c.filter((i) => !gone.includes(i.slug)));
          setWish((w) => w.filter((s) => !gone.includes(s)));
          setCompare((x) => x.filter((s) => !gone.includes(s)));
          setRecent((x) => x.filter((s) => !gone.includes(s)));
        }
      })
      .catch(() => {});
  }, [allSlugs, products]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const remember = useCallback((product) => {
    if (product?.slug) setProducts((p) => (p[product.slug] ? p : { ...p, [product.slug]: product }));
  }, []);

  // ---- cart ----
  const add = useCallback((slug, qty = 1, product) => {
    remember(product);
    setCart((cur) => {
      const found = cur.find((i) => i.slug === slug);
      return found ? cur.map((i) => (i.slug === slug ? { ...i, qty: Math.min(i.qty + qty, 999) } : i)) : [...cur, { slug, qty }];
    });
    setToast({ text: `Added to cart${product?.name ? ` — ${product.name.slice(0, 42)}` : ""}`, href: "/cart", cta: "View cart" });
  }, [remember]);
  const setQty = useCallback((slug, qty) => setCart((cur) => (qty <= 0 ? cur.filter((i) => i.slug !== slug) : cur.map((i) => (i.slug === slug ? { ...i, qty: Math.min(qty, 999) } : i)))), []);
  const remove = useCallback((slug) => setCart((cur) => cur.filter((i) => i.slug !== slug)), []);
  const clear = useCallback(() => setCart([]), []);

  // ---- wishlist ----
  const toggleWish = useCallback((slug, product) => {
    remember(product);
    setWish((w) => {
      const on = w.includes(slug);
      setToast({ text: on ? "Removed from wishlist" : "Saved to wishlist", href: "/wishlist", cta: "View wishlist" });
      return on ? w.filter((s) => s !== slug) : [...w, slug];
    });
  }, [remember]);

  // ---- compare ----
  const toggleCompare = useCallback((slug, product) => {
    remember(product);
    setCompare((c) => {
      if (c.includes(slug)) return c.filter((s) => s !== slug);
      if (c.length >= MAX_COMPARE) { setToast({ text: `You can compare up to ${MAX_COMPARE} products`, href: "/compare", cta: "Compare now" }); return c; }
      return [...c, slug];
    });
  }, [remember]);

  const viewed = useCallback((product) => {
    remember(product);
    setRecent((r) => [product.slug, ...r.filter((s) => s !== product.slug)].slice(0, 12));
  }, [remember]);

  const lines = cart.map((i) => ({ ...i, product: products[i.slug] })).filter((l) => l.product);
  const value = {
    ready,
    products,
    cart: {
      lines,
      count: cart.reduce((s, i) => s + i.qty, 0),
      subtotal: lines.reduce((s, l) => s + (hasPrice(l.product) ? l.product.price * l.qty : 0), 0),
      add, setQty, remove, clear,
    },
    wishlist: { slugs: wish, has: (s) => wish.includes(s), toggle: toggleWish, items: wish.map((s) => products[s]).filter(Boolean) },
    compare: { slugs: compare, has: (s) => compare.includes(s), toggle: toggleCompare, clear: () => setCompare([]), items: compare.map((s) => products[s]).filter(Boolean) },
    recent: { slugs: recent, items: recent.map((s) => products[s]).filter(Boolean), viewed },
    notify: (text, href, cta) => setToast({ text, href, cta }),
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span>{toast.text}</span>
          {toast.href && <Link href={toast.href}>{toast.cta}</Link>}
        </div>
      )}
    </Ctx.Provider>
  );
}

export const useStore = () => useContext(Ctx);
export const useCart = () => useContext(Ctx).cart;
export const useWishlist = () => useContext(Ctx).wishlist;
export const useCompare = () => useContext(Ctx).compare;
