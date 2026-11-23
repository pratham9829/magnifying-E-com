"use client";

// Home hero: auto-advancing "best deals" carousel.
// - Always auto-plays (every 4.5 s). Pauses only when the tab is hidden or the visitor presses pause.
// - Reduced-motion visitors get a cross-fade instead of a slide (still advances automatically).
// - Arrows, thumbnails/dots, keyboard (← →) and swipe supported.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import ProductImage from "./ProductImage";
import { useStore } from "./StoreProvider";
import { hasPrice, rupee, savePct } from "@/lib/pricing";

const INTERVAL = 4500;
const GLOWS = ["37,99,235", "6,182,212", "99,102,241", "14,165,233"];
const SPEC_KEYS = ["Capacity", "Sequential Read Performance", "Interface", "Functions", "Print speed black (ISO)", "Print speed", "Wireless capability", "Connector", "Recording Technology", "Form factor", "Cores / Threads", "Socket", "Wattage", "Efficiency", "Warranty"];

const keySpecs = (p) => {
  const map = new Map((p.specs || []).map(([k, v]) => [k, v]));
  const out = [];
  for (const k of SPEC_KEYS) {
    const v = map.get(k);
    if (v && String(v).length <= 32 && !out.includes(v)) out.push(String(v).replace(/^Yes, /, ""));
    if (out.length === 3) break;
  }
  return out;
};

/** Time left until the weekly offers close: Saturday 8:00 PM IST. */
function useCountdown() {
  const [left, setLeft] = useState(null);
  useEffect(() => {
    const target = () => {
      const now = Date.now();
      const ist = new Date(now + 5.5 * 3600_000); // IST wall clock in UTC fields
      const day = ist.getUTCDay();
      let add = (6 - day + 7) % 7;
      const t = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + add, 20, 0, 0) - 5.5 * 3600_000;
      return t > now ? t : t + 7 * 86400_000;
    };
    const tick = () => setLeft(Math.max(0, target() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  if (left == null) return null;
  const s = Math.floor(left / 1000);
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
const two = (n) => String(n).padStart(2, "0");

export default function HeroDeals({ slides = [], quick = [] }) {
  const { cart } = useStore();
  const [i, setI] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [fade, setFade] = useState(false);
  const touchX = useRef(null);
  const n = slides.length;
  const cd = useCountdown();
  const go = useCallback((d) => setI((x) => (x + d + n) % n), [n]);
  const running = !userPaused && !hidden && n > 1;

  useEffect(() => {
    setFade(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => go(1), INTERVAL);
    return () => clearTimeout(t);
  }, [i, running, go]);

  if (!n) return null;
  const glow = GLOWS[i % GLOWS.length];

  return (
    <section
      className={`hero-deals${fade ? " hd-fade" : ""}`}
      style={{ "--glow": glow }}
      aria-roledescription="carousel"
      aria-label="Best deals and top picks"
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
        if (touchX.current != null && Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div className="wrap hd-inner">
        <div className="hd-head">
          <span className="hd-head-title"><Icon name="tag" size={16} /> Best deals &amp; top picks</span>
          {cd && (
            <span className="hd-timer" aria-label="Weekly offers countdown">
              <Icon name="clock" size={14} /> Weekly offers end in
              <b>{cd.d}d</b><b>{two(cd.h)}h</b><b>{two(cd.m)}m</b><b>{two(cd.s)}s</b>
            </span>
          )}
        </div>

        <div className="hd-viewport">
          <div className="hd-track" style={fade ? undefined : { transform: `translateX(-${i * 100}%)` }}>
            {slides.map((p, idx) => {
              const pct = savePct(p);
              const priced = hasPrice(p);
              const active = idx === i;
              const summary = (p.summary || "").startsWith(p.name) ? p.summary.slice(p.name.length).replace(/^[\s.,:—-]+/, "") : p.summary;
              const specs = keySpecs(p);
              return (
                <article key={p.slug} className={`hd-slide${active ? " active" : ""}`} aria-roledescription="slide" aria-label={`${idx + 1} of ${n}`} aria-hidden={!active}>
                  <div className="hd-copy">
                    <span className={`hd-tag${pct > 0 ? " deal" : ""}`}>
                      {pct > 0 ? <><Icon name="tag" size={14} /> Hot deal · {pct}% off</> : <><Icon name="star" size={14} /> Top pick · {p.categoryName}</>}
                    </span>
                    <span className="hd-brand">{p.brand}</span>
                    <h2 className="hd-title"><Link href={`/product/${p.slug}`} tabIndex={active ? 0 : -1}>{p.name}</Link></h2>
                    {summary && <p className="hd-summary">{summary}</p>}
                    {specs.length > 0 && <div className="hd-specs">{specs.map((s) => <span key={s}><Icon name="check" size={13} stroke={3} /> {s}</span>)}</div>}
                    <div className="hd-price">
                      {priced ? (
                        <>
                          <b>{rupee(p.price)}</b>
                          {p.wasPrice > p.price && <s>{rupee(p.wasPrice)}</s>}
                          <small>+ GST</small>
                          {p.wasPrice > p.price && <span className="hd-save">You save {rupee(p.wasPrice - p.price)}</span>}
                        </>
                      ) : (
                        <><b className="hd-poq">Best dealer price</b><small>on request · quoted in 30 min</small></>
                      )}
                    </div>
                    <span className={`hd-stock${p.stock > 0 && p.stock <= 10 ? " low" : p.stock > 0 ? "" : " out"}`}>
                      {p.stock > 10 ? `In stock · ships today` : p.stock > 0 ? `Hurry — only ${p.stock} left` : "Available on order"}
                    </span>
                    <div className="hd-cta">
                      <button type="button" className="btn btn-primary" tabIndex={active ? 0 : -1} onClick={() => cart.add(p.slug, 1, p)}>
                        <Icon name="cart" size={17} /> Add to cart
                      </button>
                      <Link href={`/product/${p.slug}`} className="btn btn-ghost-light" tabIndex={active ? 0 : -1}>View deal <Icon name="arrow" size={15} /></Link>
                    </div>
                  </div>
                  <Link href={`/product/${p.slug}`} className="hd-media" tabIndex={-1} aria-hidden="true">
                    {pct > 0 ? (
                      <span className="hd-burst"><small>SAVE</small>{pct}%</span>
                    ) : (
                      <span className="hd-ribbon">TOP PICK</span>
                    )}
                    <span className="hd-img"><ProductImage product={p} w={960} eager={idx < 2} /></span>
                  </Link>
                </article>
              );
            })}
          </div>
        </div>

        {n > 1 && (
          <>
            <div className="hd-thumbs" role="tablist" aria-label="Choose a deal">
              {slides.map((p, idx) => (
                <button key={p.slug} type="button" role="tab" aria-selected={idx === i} className={idx === i ? "on" : ""} onClick={() => setI(idx)}>
                  <span className="hd-thumb-img"><ProductImage product={p} w={160} /></span>
                  <span className="hd-thumb-text">
                    <span>{p.name}</span>
                    <b>{savePct(p) > 0 ? `${savePct(p)}% off` : hasPrice(p) ? rupee(p.price) : "Best price"}</b>
                  </span>
                  {idx === i && running && <span key={`p${i}`} className="hd-bar" style={{ animationDuration: `${INTERVAL}ms` }} />}
                </button>
              ))}
            </div>
            <div className="hd-controls">
              <button type="button" className="hd-arrow" onClick={() => go(-1)} aria-label="Previous deal"><Icon name="arrow" size={18} style={{ transform: "rotate(180deg)" }} /></button>
              <div className="hd-dots" aria-hidden="true">
                {slides.map((p, idx) => (
                  <button key={p.slug} type="button" tabIndex={-1} className={idx === i ? "on" : ""} onClick={() => setI(idx)}>
                    {idx === i && running && <span key={`d${i}`} className="hd-progress" style={{ animationDuration: `${INTERVAL}ms` }} />}
                  </button>
                ))}
              </div>
              <button type="button" className="hd-arrow" onClick={() => go(1)} aria-label="Next deal"><Icon name="arrow" size={18} /></button>
              <button type="button" className="hd-arrow" onClick={() => setUserPaused((v) => !v)} aria-label={userPaused ? "Play carousel" : "Pause carousel"} title={userPaused ? "Play" : "Pause"}>
                {userPaused
                  ? <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l14 8-14 8z" /></svg>
                  : <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>}
              </button>
              <Link href="/deals" className="hd-all">See all deals <Icon name="arrow" size={14} /></Link>
            </div>
          </>
        )}

        {quick.length > 0 && (
          <div className="quickfind hd-quick">
            <span>Popular:</span>
            {quick.map(([l, q]) => <Link key={l} href={`/search?q=${encodeURIComponent(q)}`}>{l}</Link>)}
          </div>
        )}
      </div>
    </section>
  );
}
