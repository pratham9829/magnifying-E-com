"use client";

// Single-series column chart: daily revenue (paid/confirmed orders). Hover tooltip per column,
// plus a table view for accessibility. Thin columns, 4px rounded tops anchored to the baseline.
import { useState } from "react";

const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function RevenueChart({ days }) {
  const [hover, setHover] = useState(null);
  const [table, setTable] = useState(false);
  const max = Math.max(1, ...days.map((d) => d.revenue));
  const mag = 10 ** Math.floor(Math.log10(Math.max(max, 10)));
  const nice = Math.ceil(max / mag) * mag;
  const H = 180;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, marginBottom: 10 }}>
        <h2 style={{ fontSize: 18, margin: 0 }}>Revenue · last 14 days</h2>
        <button className="linkbtn" onClick={() => setTable((t) => !t)}>{table ? "Show chart" : "View as table"}</button>
      </div>
      {days.every((d) => !d.revenue) ? (
        <div className="empty" style={{ padding: "48px 20px" }}>
          <h3 style={{ fontSize: 16 }}>No paid orders in the last 14 days</h3>
          <p className="muted" style={{ margin: 0 }}>Daily revenue appears here once orders are paid or confirmed as cash on delivery.</p>
        </div>
      ) : table ? (
        <table className="table">
          <thead><tr><th>Date</th><th style={{ textAlign: "right" }}>Orders</th><th style={{ textAlign: "right" }}>Revenue</th></tr></thead>
          <tbody>{days.map((d) => <tr key={d.key}><td>{d.label}</td><td style={{ textAlign: "right" }}>{d.orders}</td><td style={{ textAlign: "right" }}>{inr(d.revenue)}</td></tr>)}</tbody>
        </table>
      ) : (
        <div style={{ position: "relative", paddingLeft: 52 }}>
          {[1, 0.5, 0].map((f) => (
            <div key={f} style={{ position: "absolute", left: 0, right: 0, top: (1 - f) * H, borderTop: f ? "1px dashed var(--line)" : "1px solid var(--line-2)", fontSize: 11, color: "var(--muted)" }}>
              <span style={{ position: "absolute", left: 0, top: -8, width: 46, textAlign: "right" }}>{f ? (nice * f >= 1000 ? `₹${Math.round((nice * f) / 1000)}k` : inr(nice * f)) : "0"}</span>
            </div>
          ))}
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${days.length}, 1fr)`, height: H, alignItems: "end", gap: 2, position: "relative" }} onMouseLeave={() => setHover(null)}>
            {days.map((d, i) => (
              <div key={d.key} onMouseEnter={() => setHover(i)} style={{ height: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center", cursor: "default" }} aria-label={`${d.label}: ${inr(d.revenue)}, ${d.orders} orders`}>
                <div style={{ width: "min(22px, 70%)", height: `${(d.revenue / nice) * 100}%`, minHeight: d.revenue ? 3 : 0, background: hover === i ? "var(--brand-dark)" : "var(--brand)", borderRadius: "4px 4px 0 0", transition: "background .15s" }} />
              </div>
            ))}
            {hover !== null && (
              <div role="tooltip" style={{ position: "absolute", bottom: H + 6 - (days[hover].revenue / nice) * H, left: `${((hover + 0.5) / days.length) * 100}%`, transform: "translateX(-50%)", background: "#fff", border: "1px solid var(--line)", boxShadow: "var(--shadow)", borderRadius: 8, padding: "6px 10px", fontSize: 12.5, whiteSpace: "nowrap", pointerEvents: "none", color: "var(--text)" }}>
                <b style={{ color: "var(--ink)" }}>{inr(days[hover].revenue)}</b> · {days[hover].orders} order{days[hover].orders === 1 ? "" : "s"}<br /><span className="muted">{days[hover].label}</span>
              </div>
            )}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${days.length}, 1fr)`, gap: 2, fontSize: 11, color: "var(--muted)", marginTop: 6 }}>
            {days.map((d, i) => <span key={d.key} style={{ textAlign: "center", visibility: i % 2 === 0 || i === days.length - 1 ? "visible" : "hidden" }}>{d.short}</span>)}
          </div>
        </div>
      )}
    </div>
  );
}
