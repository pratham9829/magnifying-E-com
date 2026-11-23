"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCompare } from "./StoreProvider";
import ProductImage from "./ProductImage";
import Icon from "./Icon";

export default function CompareTray() {
  const compare = useCompare();
  const pathname = usePathname();
  if (!compare.slugs.length || pathname === "/compare" || pathname.startsWith("/admin") || pathname.startsWith("/checkout")) return null;
  return (
    <div className="compare-tray no-print" role="region" aria-label="Compare products">
      <Icon name="compare" size={18} />
      <span style={{ fontSize: 14, fontWeight: 600 }}>Compare ({compare.slugs.length}/4)</span>
      <div className="thumbs-mini">
        {compare.items.map((p) => <span key={p.slug} title={p.name}><ProductImage product={p} /></span>)}
      </div>
      <Link href="/compare" className="btn btn-primary btn-sm">Compare now</Link>
      <button className="btn btn-sm btn-ghost-light" onClick={compare.clear}>Clear</button>
    </div>
  );
}
