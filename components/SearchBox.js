"use client";

// Header search with live suggestions (products, categories, brands) and recent searches.
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Icon from "./Icon";
import ProductImage from "./ProductImage";
import { rupee, hasPrice } from "@/lib/pricing";

const RECENT_KEY = "ms_recent_searches";
const readRecent = () => { try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); } catch { return []; } };

export default function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sel, setSel] = useState(-1);
  const [recent, setRecent] = useState([]);
  const inputRef = useRef(null);
  const boxRef = useRef(null);

  useEffect(() => setRecent(readRecent()), []);

  // Ctrl/Cmd + K focuses search
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); inputRef.current?.focus(); setOpen(true); }
    };
    const onClick = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onClick); };
  }, []);

  // debounced live search
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) { setRes(null); return; }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d) => { setRes(d); setSel(-1); })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 180);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q]);

  const saveRecent = (term) => {
    const next = [term, ...readRecent().filter((x) => x.toLowerCase() !== term.toLowerCase())].slice(0, 8);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch {}
    setRecent(next);
  };

  const go = (term) => {
    const t = term.trim();
    if (!t) return;
    saveRecent(t);
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(t)}`);
  };

  const products = res?.products || [];
  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, products.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, -1)); }
    else if (e.key === "Escape") setOpen(false);
    else if (e.key === "Enter" && sel >= 0 && products[sel]) {
      e.preventDefault(); saveRecent(q.trim()); setOpen(false); router.push(`/product/${products[sel].slug}`);
    }
  };

  const showRecent = open && q.trim().length < 2 && recent.length > 0;
  const showResults = open && q.trim().length >= 2;

  return (
    <div className="search-wrap" ref={boxRef}>
      <form className="searchbar" role="search" onSubmit={(e) => { e.preventDefault(); go(q); }}>
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search products, brands, model or SKU…"
          aria-label="Search products"
          aria-autocomplete="list"
          autoComplete="off"
        />
        {loading ? <span className="spinner" style={{ marginRight: 10, color: "var(--muted)" }} /> : <kbd>Ctrl K</kbd>}
        <button type="submit" aria-label="Search"><Icon name="search" size={18} /></button>
      </form>

      {showRecent && (
        <div className="suggest">
          <div className="suggest-head">
            Recent searches
            <button type="button" onClick={() => { try { localStorage.removeItem(RECENT_KEY); } catch {} setRecent([]); }}>Clear</button>
          </div>
          <div className="chip-row">
            {recent.map((r) => <Link key={r} href={`/search?q=${encodeURIComponent(r)}`} onClick={() => setOpen(false)}>{r}</Link>)}
          </div>
        </div>
      )}

      {showResults && res && (
        <div className="suggest" role="listbox">
          {(res.categories?.length > 0 || res.brands?.length > 0) && (
            <div className="chip-row" style={{ paddingTop: 12 }}>
              {res.categories.map((c) => <Link key={c.slug} href={`/category/${c.slug}`} onClick={() => setOpen(false)}>in {c.name}</Link>)}
              {res.brands.map((b) => <Link key={b.slug} href={`/brand/${b.slug}`} onClick={() => setOpen(false)}>{b.name}</Link>)}
            </div>
          )}
          {products.length > 0 && <div className="suggest-head">Products</div>}
          {products.map((p, i) => (
            <Link key={p.slug} href={`/product/${p.slug}`} className={i === sel ? "sel" : ""} onClick={() => { saveRecent(q.trim()); setOpen(false); }} role="option" aria-selected={i === sel}>
              <span className="ph" style={{ display: "block" }}><ProductImage product={p} /></span>
              <span style={{ minWidth: 0 }}>
                <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</span>
                <small>{p.brand} · {p.sku}</small>
              </span>
              <b>{hasPrice(p) ? rupee(p.price) : "Get quote"}</b>
            </Link>
          ))}
          {!products.length && !loading && (
            <p style={{ padding: "14px", margin: 0, fontSize: 14 }} className="muted">
              No products match “{q}”. <Link href={`/quotation?need=${encodeURIComponent(q)}`} style={{ color: "var(--brand)", fontWeight: 600 }} onClick={() => setOpen(false)}>Ask the desk to source it →</Link>
            </p>
          )}
          {products.length > 0 && (
            <div className="suggest-foot">
              <button type="button" className="linkbtn" onClick={() => go(q)}>See all results for “{q.trim()}” →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
