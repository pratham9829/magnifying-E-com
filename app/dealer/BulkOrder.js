"use client";

import { useActionState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { useStore } from "@/components/StoreProvider";
import { resolveBulk } from "@/app/actions/bulk";
import { hasPrice, rupee } from "@/lib/pricing";

export default function BulkOrder() {
  const [state, action, pending] = useActionState(resolveBulk, null);
  const { cart } = useStore();
  const buyable = (state?.matched || []).filter((m) => hasPrice(m.product));
  const quoteOnly = (state?.matched || []).filter((m) => !hasPrice(m.product));
  const quoteText = [...quoteOnly.map((m) => `${m.qty} x ${m.product.name} (${m.product.sku})`), ...(state?.unmatched || [])].join("\n");

  return (
    <div className="form">
      <form action={action} className="form">
        <div className="field">
          <label htmlFor="lines">Paste SKUs and quantities — one per line</label>
          <textarea id="lines" name="lines" rows={6} placeholder={"SDCZ48-064G, 50\nST1000VX005 20\n10 x 53X75A"} />
        </div>
        <label className="dropzone">
          <Icon name="upload" size={22} /> <b>Or upload Excel / CSV</b> <span className="muted">(columns: SKU, quantity — max 2 MB)</span>
          <input type="file" name="file" accept=".xlsx,.csv" style={{ display: "block", margin: "10px auto 0" }} />
        </label>
        {state?.error && <div className="notice notice-err">{state.error}</div>}
        <button className="btn btn-primary" disabled={pending}>{pending ? <><span className="spinner" /> Matching…</> : "Match products"}</button>
      </form>

      {state?.ok && (
        <div className="panel" style={{ padding: 0 }}>
          <div style={{ padding: "14px 16px", display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", alignItems: "center", borderBottom: "1px solid var(--line)" }}>
            <b>{state.matched.length} matched · {state.unmatched.length} not found</b>
            <div style={{ display: "flex", gap: 8 }}>
              {buyable.length > 0 && <button className="btn btn-primary btn-sm" onClick={() => buyable.forEach((m) => cart.add(m.product.slug, m.qty, m.product))}><Icon name="cart" size={15} /> Add {buyable.length} to cart</button>}
              {quoteText && <Link className="btn btn-outline btn-sm" href={`/quotation?items=${encodeURIComponent(quoteText)}`}>Quote the rest</Link>}
            </div>
          </div>
          <table className="table">
            <thead><tr><th>Product</th><th>SKU</th><th>Qty</th><th style={{ textAlign: "right" }}>Your price</th><th>Stock</th></tr></thead>
            <tbody>
              {state.matched.map((m) => (
                <tr key={m.product.slug}>
                  <td><Link href={`/product/${m.product.slug}`}>{m.product.name}</Link></td>
                  <td className="mono">{m.product.sku}</td>
                  <td>{m.qty}</td>
                  <td style={{ textAlign: "right" }}>{hasPrice(m.product) ? rupee(m.product.price) : "Quote"}</td>
                  <td>{m.product.stock >= m.qty ? <span className="stock in">{m.product.stock}</span> : <span className="stock low">{m.product.stock}</span>}</td>
                </tr>
              ))}
              {state.unmatched.map((u) => <tr key={u}><td colSpan={5} className="muted">Not found: {u}</td></tr>)}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
