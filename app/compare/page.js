"use client";

import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import ProductImage from "@/components/ProductImage";
import { useStore } from "@/components/StoreProvider";
import { hasPrice, rupee } from "@/lib/pricing";

// Preferred row order for IT hardware; any other spec keys follow.
const PRIORITY = ["Processor", "Model", "Cores / Threads", "Memory", "RAM", "Storage", "Capacity", "Display", "Graphics", "Interface", "Connector", "Sequential Read Performance", "Sequential Write Performance", "Functions", "Print speed", "Print speed black (ISO)", "Print technology", "Duplex printing", "Wireless capability", "Form factor", "Recording Technology", "Socket", "Wattage", "Efficiency", "Warranty", "Dimensions (L x W x H)", "Weight"];
const SKIP = /^(Brand|Model \/ part no\.|Stock as of|Model Number|Certifications|Product Features|In The Box|Print speed footnote|First page out footnote|Duty cycle note)$/;

export default function ComparePage() {
  const { compare, cart, ready } = useStore();
  const [diffOnly, setDiffOnly] = useState(false);
  const items = compare.items;

  if (!ready) return <div className="wrap section"><div className="skeleton" style={{ height: 400 }} /></div>;

  const keys = [...new Set(items.flatMap((p) => (p.specs || []).map(([k]) => k)))].filter((k) => !SKIP.test(k));
  keys.sort((a, b) => {
    const ia = PRIORITY.indexOf(a), ib = PRIORITY.indexOf(b);
    return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
  });
  const val = (p, k) => (p.specs || []).find(([sk]) => sk === k)?.[1] || "—";
  const rows = keys.filter((k) => items.filter((p) => val(p, k) !== "—").length >= 1).slice(0, 60);
  const differs = (k) => new Set(items.map((p) => val(p, k))).size > 1;

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <nav className="crumbs"><Link href="/">Home</Link><span>/</span><span>Compare</span></nav>
          <h1 style={{ fontSize: "clamp(26px,3.2vw,38px)" }}>Compare products</h1>
          <p>Compare up to 4 products side by side — price, brand, warranty and technical specifications.</p>
        </div>
      </section>
      <section className="section-sm">
        <div className="wrap">
          {items.length < 2 ? (
            <div className="empty">
              <div className="ic"><Icon name="compare" size={26} /></div>
              <h3>{items.length ? "Add one more product to compare" : "No products selected"}</h3>
              <p className="muted">Use the compare button on any product card or product page. Works best for products in the same category.</p>
              <Link href="/categories" className="btn btn-primary">Browse products</Link>
            </div>
          ) : (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
                <label className="check"><input type="checkbox" checked={diffOnly} onChange={(e) => setDiffOnly(e.target.checked)} /> Show only differences</label>
                <button className="linkbtn danger" onClick={compare.clear}>Clear all</button>
              </div>
              <div style={{ overflowX: "auto", border: "1px solid var(--line)", borderRadius: 12 }}>
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th scope="col">Product</th>
                      {items.map((p) => (
                        <td key={p.slug} style={{ minWidth: 220 }}>
                          <div style={{ display: "flex", justifyContent: "flex-end" }}><button className="linkbtn danger" onClick={() => compare.toggle(p.slug)} aria-label={`Remove ${p.name}`}>Remove</button></div>
                          <Link href={`/product/${p.slug}`} style={{ display: "block", height: 130, margin: "4px 0 10px" }}><ProductImage product={p} /></Link>
                          <Link href={`/product/${p.slug}`} style={{ fontWeight: 600, color: "var(--ink)", fontSize: 14 }}>{p.name}</Link>
                          <div style={{ marginTop: 10 }}>
                            {hasPrice(p) && p.stock > 0
                              ? <button className="btn btn-primary btn-sm btn-block" onClick={() => cart.add(p.slug, 1, p)}>Add to cart</button>
                              : <Link className="btn btn-outline btn-sm btn-block" href={`/quotation?item=${p.slug}`}>Get quote</Link>}
                          </div>
                        </td>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr><th scope="row">Price (excl. GST)</th>{items.map((p) => <td key={p.slug}><b>{hasPrice(p) ? rupee(p.price) : "On request"}</b></td>)}</tr>
                    <tr><th scope="row">Brand</th>{items.map((p) => <td key={p.slug}>{p.brand}</td>)}</tr>
                    <tr><th scope="row">Model / SKU</th>{items.map((p) => <td key={p.slug} className="mono">{p.sku}</td>)}</tr>
                    <tr><th scope="row">Category</th>{items.map((p) => <td key={p.slug}>{p.categoryName} · {p.sub}</td>)}</tr>
                    <tr><th scope="row">Availability</th>{items.map((p) => <td key={p.slug}>{p.stock > 0 ? `${p.stock} in stock` : "On order"}</td>)}</tr>
                    <tr><th scope="row">Warranty</th>{items.map((p) => <td key={p.slug}>{p.warranty || "—"}</td>)}</tr>
                    {rows.filter((k) => !diffOnly || differs(k)).map((k) => (
                      <tr key={k} className={differs(k) ? "diff" : ""}><th scope="row">{k}</th>{items.map((p) => <td key={p.slug} style={{ whiteSpace: "pre-line" }}>{val(p, k)}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
