"use client";

import { useState } from "react";
import ProductImage from "./ProductImage";
import Icon from "./Icon";
import { IMG } from "@/data/site";

export default function ProductGallery({ product, images = [], badge }) {
  const list = images.length ? images : product.img ? [product.img] : [];
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const [lightbox, setLightbox] = useState(false);
  const current = { ...product, img: list[i] || null };

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div className="pdp-gallery-wrap">
      <div
        className={`pdp-gallery${zoom && list.length ? " zooming" : ""}`}
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={onMove}
        onClick={() => list.length && setLightbox(true)}
        style={{ "--o": origin }}
        role={list.length ? "button" : undefined}
        aria-label={list.length ? "Open full-size image" : undefined}
      >
        {badge}
        <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "center" }}>
          <div style={{ width: "100%", height: "100%" }}>
            <ProductImage key={list[i] || "ph"} product={current} w={1080} eager />
          </div>
        </div>
        {list.length > 0 && <span className="zoom-hint"><Icon name="zoom" size={12} /> Hover to zoom · click to enlarge</span>}
        {product.rep && i === 0 && (
          <span style={{ position: "absolute", top: 12, left: 0, right: 0, textAlign: "center", fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>
            Representative image of the series
          </span>
        )}
      </div>
      {list.length > 1 && (
        <div className="thumbs" role="tablist" aria-label="Product images">
          {list.map((src, idx) => (
            <button key={src} className={idx === i ? "on" : ""} onClick={() => setI(idx)} aria-label={`Image ${idx + 1}`} aria-selected={idx === i} role="tab">
              <img src={IMG(src, 160)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(false)} role="dialog" aria-label="Product image">
          <img src={IMG(list[i], 1600)} alt={product.name} />
          <button className="btn btn-outline btn-sm" onClick={() => setLightbox(false)}><Icon name="close" size={16} /> Close</button>
        </div>
      )}
    </div>
  );
}
