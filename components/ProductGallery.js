"use client";

// Product image gallery: main image with prev/next, thumbnails, and a click-to-open
// full-size viewer (arrow keys + Esc). No hover zoom.
import { useCallback, useEffect, useRef, useState } from "react";
import ProductImage from "./ProductImage";
import Icon from "./Icon";
import { IMG } from "@/data/site";

export default function ProductGallery({ product, images = [], badge }) {
  const list = images.length ? images : product.img ? [product.img] : [];
  const [i, setI] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const touchX = useRef(null);
  const many = list.length > 1;
  const go = useCallback((d) => setI((x) => (x + d + list.length) % list.length), [list.length]);
  const current = { ...product, img: list[i] || null };

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [lightbox, go]);

  // swipe on touch screens
  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchX.current == null || !many) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    touchX.current = null;
  };

  return (
    <div className="pdp-gallery-wrap">
      <div className="pdp-gallery" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {badge}
        <button type="button" className="pdp-main" onClick={() => list.length && setLightbox(true)} aria-label={list.length ? "Open full-size image" : product.name}>
          <ProductImage key={list[i] || "ph"} product={current} w={1080} eager />
        </button>
        {many && (
          <>
            <button type="button" className="gal-nav prev" onClick={() => go(-1)} aria-label="Previous image"><Icon name="arrow" size={18} style={{ transform: "rotate(180deg)" }} /></button>
            <button type="button" className="gal-nav next" onClick={() => go(1)} aria-label="Next image"><Icon name="arrow" size={18} /></button>
            <span className="gal-count">{i + 1} / {list.length}</span>
          </>
        )}
        {product.rep && i === 0 && <span className="gal-note">Representative image of the series</span>}
      </div>
      {many && (
        <div className="thumbs" role="tablist" aria-label="Product images">
          {list.map((src, idx) => (
            <button key={src} type="button" className={idx === i ? "on" : ""} onClick={() => setI(idx)} aria-label={`Image ${idx + 1}`} aria-selected={idx === i} role="tab">
              <img src={IMG(src, 160)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(false)} role="dialog" aria-modal="true" aria-label={`${product.name} — image ${i + 1} of ${list.length}`}>
          <img src={IMG(list[i], 1600)} alt={product.name} onClick={(e) => e.stopPropagation()} />
          {many && (
            <>
              <button type="button" className="gal-nav prev lb" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous image"><Icon name="arrow" size={20} style={{ transform: "rotate(180deg)" }} /></button>
              <button type="button" className="gal-nav next lb" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next image"><Icon name="arrow" size={20} /></button>
            </>
          )}
          <button type="button" className="btn btn-outline btn-sm lb-close" onClick={() => setLightbox(false)}><Icon name="close" size={16} /> Close</button>
        </div>
      )}
    </div>
  );
}
