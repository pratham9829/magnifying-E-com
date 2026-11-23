"use client";

import { useEffect, useRef, useState } from "react";
import { IMG } from "@/data/site";

const BRAND_LABEL = { SANDISK: "SanDisk", SEAGATE: "Seagate", HP: "HP", INTEL: "Intel" };

export default function ProductImage({ product, w = 640, className, eager }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef(null);
  const src = IMG(product.img, w);

  // An image that failed before React hydrated never fires onError — check it explicitly.
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, [src]);

  if (!src || failed) {
    return (
      <div className={`img-ph ${className || ""}`} role="img" aria-label={product.name}>
        <span>
          <strong style={{ display: "block", fontFamily: "var(--display)", fontSize: "1.5em", color: "var(--ink-2)" }}>
            {BRAND_LABEL[product.brand] || product.brand}
          </strong>
          {product.sku}
        </span>
      </div>
    );
  }
  return (
    <img ref={ref} src={src} alt={product.name} loading={eager ? "eager" : "lazy"} decoding="async" width="600" height="600" className={className} onError={() => setFailed(true)} />
  );
}
