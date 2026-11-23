"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import ProductCard from "./ProductCard";
import { hasPrice } from "@/lib/pricing";

const SKIP_SPEC = /^(brand|model|model number|model \/ part no\.|stock|stock as of|dimensions|weight|certifications|product features|compatibility|in the box|operating temperature|non-operating temperature|warranty|what.s included|print speed footnote|first page out footnote|duty cycle note)/i;

/** Pick spec keys that make useful filters for this product set. */
function specFacets(products) {
  const byKey = new Map();
  for (const p of products) {
    const seen = new Set();
    for (const [k, v] of p.specs || []) {
      if (!k || !v || SKIP_SPEC.test(k) || seen.has(k) || String(v).length > 40) continue;
      seen.add(k);
      if (!byKey.has(k)) byKey.set(k, new Map());
      const m = byKey.get(k);
      m.set(v, (m.get(v) || 0) + 1);
    }
  }
  return [...byKey]
    .map(([key, vals]) => ({ key, vals: [...vals].sort((a, b) => b[1] - a[1]), cover: [...vals.values()].reduce((s, n) => s + n, 0) }))
    .filter((f) => f.vals.length >= 2 && f.vals.length <= 14 && f.cover >= Math.max(2, products.length * 0.3))
    .sort((a, b) => b.cover - a.cover)
    .slice(0, 5);
}

function Group({ title, children, defaultOpen = true }) {
  return <details open={defaultOpen}><summary>{title}</summary><div className="opts">{children}</div></details>;
}

const SORTS = [
  ["", "Featured"],
  ["best", "Best selling"],
  ["popular", "Popularity"],
  ["new", "Newest arrivals"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
];

export default function Listing({ products, initialSort = "", initialSub = "", showCategory = false, emptyNote }) {
  const [sort, setSort] = useState(initialSort);
  const [subs, setSubs] = useState(initialSub ? [initialSub] : []);
  const [brands, setBrands] = useState([]);
  const [cats, setCats] = useState([]);
  const [specSel, setSpecSel] = useState({}); // key -> [values]
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [inStock, setInStock] = useState(false);
  const [onSale, setOnSale] = useState(false);
  const [priced, setPriced] = useState("");
  const [shown, setShown] = useState(24);
  const [open, setOpen] = useState(false);

  const count = (key) => products.reduce((m, p) => ((m[p[key]] = (m[p[key]] || 0) + 1), m), {});
  const subCounts = useMemo(() => count("sub"), [products]);
  const brandCounts = useMemo(() => count("brand"), [products]);
  const catCounts = useMemo(() => products.reduce((m, p) => ((m[p.category] = { n: (m[p.category]?.n || 0) + 1, name: p.categoryName }), m), {}), [products]);
  const facets = useMemo(() => specFacets(products), [products]);
  const saleCount = products.filter((p) => p.wasPrice > p.price).length;

  const toggle = (list, set, v) => { set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]); setShown(24); };
  const toggleSpec = (k, v) => {
    setSpecSel((s) => { const cur = s[k] || []; const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]; return { ...s, [k]: next }; });
    setShown(24);
  };

  let list = products.filter((p) => {
    if (subs.length && !subs.includes(p.sub)) return false;
    if (brands.length && !brands.includes(p.brand)) return false;
    if (cats.length && !cats.includes(p.category)) return false;
    if (inStock && p.stock <= 0) return false;
    if (onSale && !(p.wasPrice > p.price)) return false;
    if (priced === "priced" && !hasPrice(p)) return false;
    if (priced === "quote" && hasPrice(p)) return false;
    if ((min || max) && !hasPrice(p)) return false;
    if (min && p.price < Number(min)) return false;
    if (max && p.price > Number(max)) return false;
    for (const [k, vals] of Object.entries(specSel)) {
      if (!vals.length) continue;
      const v = (p.specs || []).find(([sk]) => sk === k)?.[1];
      if (!vals.includes(v)) return false;
    }
    return true;
  });
  const pv = (p, d) => (hasPrice(p) ? p.price : d);
  const sorters = {
    "price-asc": (a, b) => pv(a, Infinity) - pv(b, Infinity),
    "price-desc": (a, b) => pv(b, -1) - pv(a, -1),
    new: (a, b) => b.createdAt - a.createdAt,
    popular: (a, b) => b.views - a.views || b.stock - a.stock,
    best: (a, b) => b.salesCount - a.salesCount || b.views - a.views,
  };
  if (sorters[sort]) list = [...list].sort(sorters[sort]);

  const chips = [
    ...subs.map((s) => ({ label: s, clear: () => setSubs(subs.filter((x) => x !== s)) })),
    ...brands.map((b) => ({ label: b, clear: () => setBrands(brands.filter((x) => x !== b)) })),
    ...cats.map((c) => ({ label: catCounts[c]?.name || c, clear: () => setCats(cats.filter((x) => x !== c)) })),
    ...Object.entries(specSel).flatMap(([k, vals]) => vals.map((v) => ({ label: `${k}: ${v}`, clear: () => toggleSpec(k, v) }))),
    ...(min || max ? [{ label: `₹${min || 0} – ${max ? "₹" + max : "any"}`, clear: () => { setMin(""); setMax(""); } }] : []),
    ...(inStock ? [{ label: "In stock", clear: () => setInStock(false) }] : []),
    ...(onSale ? [{ label: "On sale", clear: () => setOnSale(false) }] : []),
    ...(priced ? [{ label: priced === "priced" ? "Priced items" : "Price on request", clear: () => setPriced("") }] : []),
  ];
  const clearAll = () => { setSubs([]); setBrands([]); setCats([]); setSpecSel({}); setMin(""); setMax(""); setInStock(false); setOnSale(false); setPriced(""); };

  if (!products.length) {
    return (
      <div className="empty">
        <div className="ic"><Icon name="package" size={26} /></div>
        <h3>Products for this range are being added</h3>
        <p className="muted" style={{ maxWidth: 520, margin: "0 auto 16px" }}>{emptyNote || "Our counter stocks this range. Share your requirement and the desk will quote live stock and the best rate."}</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/quotation" className="btn btn-primary">Request a quotation</Link>
          <Link href="/categories" className="btn btn-outline">Browse other categories</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="listing">
      <aside className={`filters${open ? " open" : ""}`} aria-label="Filters">
        {showCategory && Object.keys(catCounts).length > 1 && (
          <Group title="Category">
            {Object.entries(catCounts).map(([slug, c]) => (
              <label key={slug}><input type="checkbox" checked={cats.includes(slug)} onChange={() => toggle(cats, setCats, slug)} /> {c.name}<span>{c.n}</span></label>
            ))}
          </Group>
        )}
        {Object.keys(subCounts).length > 1 && (
          <Group title="Product type">
            {Object.entries(subCounts).sort((a, b) => b[1] - a[1]).map(([s, n]) => (
              <label key={s}><input type="checkbox" checked={subs.includes(s)} onChange={() => toggle(subs, setSubs, s)} /> {s}<span>{n}</span></label>
            ))}
          </Group>
        )}
        <Group title="Brand">
          {Object.entries(brandCounts).sort((a, b) => b[1] - a[1]).map(([b, n]) => (
            <label key={b}><input type="checkbox" checked={brands.includes(b)} onChange={() => toggle(brands, setBrands, b)} /> {b}<span>{n}</span></label>
          ))}
        </Group>
        <details open>
          <summary>Price (excl. GST)</summary>
          <div className="price-range">
            <input type="number" min="0" inputMode="numeric" placeholder="Min ₹" value={min} onChange={(e) => setMin(e.target.value)} aria-label="Minimum price" />
            <span className="muted">–</span>
            <input type="number" min="0" inputMode="numeric" placeholder="Max ₹" value={max} onChange={(e) => setMax(e.target.value)} aria-label="Maximum price" />
          </div>
        </details>
        <Group title="Availability">
          <label><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> In stock now</label>
          <label><input type="radio" name="priced" checked={priced === "priced"} onChange={() => setPriced("priced")} /> Price listed</label>
          <label><input type="radio" name="priced" checked={priced === "quote"} onChange={() => setPriced("quote")} /> Price on request</label>
          {priced && <button className="linkbtn" style={{ textAlign: "left" }} onClick={() => setPriced("")}>Any pricing</button>}
        </Group>
        {saleCount > 0 && (
          <Group title="Discount">
            <label><input type="checkbox" checked={onSale} onChange={(e) => setOnSale(e.target.checked)} /> On sale<span>{saleCount}</span></label>
          </Group>
        )}
        {facets.map((f) => (
          <Group key={f.key} title={f.key} defaultOpen={false}>
            {f.vals.map(([v, n]) => (
              <label key={v}><input type="checkbox" checked={(specSel[f.key] || []).includes(v)} onChange={() => toggleSpec(f.key, v)} /> {v}<span>{n}</span></label>
            ))}
          </Group>
        ))}
        {chips.length > 0 && <button className="btn btn-outline btn-sm btn-block" style={{ marginTop: 12 }} onClick={clearAll}>Clear all filters</button>}
      </aside>

      <div>
        <div className="toolbar">
          <button className="btn btn-outline btn-sm filter-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            <Icon name="filter" size={15} /> Filters {chips.length ? `(${chips.length})` : ""}
          </button>
          <span className="muted" style={{ fontSize: 14 }}><b style={{ color: "var(--ink)" }}>{list.length}</b> of {products.length} products · prices excl. GST</span>
          <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14 }}>
            <span className="muted">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        </div>
        {chips.length > 0 && (
          <div className="active-filters">
            {chips.map((c) => <button key={c.label} onClick={c.clear}>{c.label} <Icon name="close" size={12} /></button>)}
          </div>
        )}
        {list.length ? (
          <>
            <div className="grid grid-3">{list.slice(0, shown).map((p) => <ProductCard key={p.slug} product={p} />)}</div>
            {list.length > shown && (
              <div style={{ textAlign: "center", marginTop: 26 }}>
                <button className="btn btn-outline" onClick={() => setShown((n) => n + 24)}>Show more ({list.length - shown} more)</button>
              </div>
            )}
          </>
        ) : (
          <div className="empty">
            <h3>No products match these filters</h3>
            <p className="muted">Try removing a filter, or ask the desk — the counter stocks more than the online catalogue.</p>
            <button className="btn btn-outline" onClick={clearAll}>Clear all filters</button>
          </div>
        )}
      </div>
    </div>
  );
}
