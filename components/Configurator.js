"use client";

import { useState } from "react";
import Icon from "./Icon";
import { rupee, waLink, SITE } from "@/data/site";

// Preset parts are illustrative builds; prices update from the catalogue desk.
const PRESETS = {
  "Office / billing": {
    title: "Office / billing desk",
    parts: [
      ["Processor", "Intel Core i3 12th Gen", 9850],
      ["Motherboard", "Gigabyte H610M D3H DDR4", 9208],
      ["Memory", "Aarvex 8GB DDR4 3200MHz", 1788],
      ["Storage", "Foxin 256GB SATA SSD", 2809],
      ["Cabinet", "Intex cabinet with SMPS", 1152],
    ],
  },
  "CAD / design": {
    title: "CAD / design workstation",
    parts: [
      ["Processor", "Intel Core i7 12700K", 36650],
      ["Motherboard", "Gigabyte H610M D3H WIFI DDR4", 9208],
      ["Memory", "32GB DDR4 3200MHz (2 × 16GB)", 6400],
      ["Storage", "1TB NVMe PCIe 4.0 SSD", 5900],
      ["Graphics", "NVIDIA RTX 4060 8GB", 29500],
      ["Power", "DeepCool PN850M 850W Gold", 9045],
    ],
  },
  Gaming: {
    title: "Gaming rig",
    parts: [
      ["Processor", "Intel Core i7 14700F", 33728],
      ["Motherboard", "B760 DDR5 Wi-Fi", 15800],
      ["Memory", "32GB DDR5 5600MHz", 9800],
      ["Storage", "1TB NVMe PCIe 4.0 SSD", 5900],
      ["Graphics", "NVIDIA RTX 4070 Ti 12GB", 72500],
      ["Power", "DeepCool PN850M 850W Gold", 9045],
    ],
  },
  "CCTV node": {
    title: "CCTV recording node",
    parts: [
      ["Processor", "Intel Core i5 12400", 14980],
      ["Motherboard", "Gigabyte H610M D3H DDR4", 9208],
      ["Memory", "Aarvex 8GB DDR4 3200MHz", 1788],
      ["Boot drive", "Foxin 256GB SATA SSD", 2809],
      ["Storage", "Seagate 2TB × 2 (surveillance pool)", 24518],
      ["Cabinet", "Intex cabinet with SMPS", 1152],
    ],
  },
};

export default function Configurator() {
  const [key, setKey] = useState("Office / billing");
  const preset = PRESETS[key];
  const total = preset.parts.reduce((s, p) => s + p[2], 0);
  const msg = `Hi, please quote the ${preset.title} build:\n${preset.parts.map((p) => `${p[0]}: ${p[1]}`).join("\n")}\nEstimated ${rupee(total)} + GST`;

  return (
    <div className="config">
      <div className="config-l">
        <span className="eyebrow">Custom rig configurator</span>
        <h2>Assembled, bench-tested, dispatched in 24 hours.</h2>
        <p>Pick a use case and the desk pre-loads a compatible bill of materials at dealer rates. Swap any part on the quote.</p>
        <div className="config-tabs">
          {Object.keys(PRESETS).map((k) => (
            <button key={k} className={k === key ? "on" : ""} onClick={() => setKey(k)}>{k}</button>
          ))}
        </div>
        <ul className="ticks">
          <li>100% guaranteed component compatibility</li>
          <li>Safe packaging &amp; pan-India insured dispatch</li>
          <li>Every rig undergoes a mandatory 24-hour stability bench test</li>
        </ul>
      </div>
      <div className="config-r">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <h3 style={{ margin: 0 }}>{preset.title}</h3>
          <span className="mono" style={{ fontSize: 11, color: "var(--brand)", fontWeight: 700 }}>★ READY IN 24H</span>
        </div>
        {preset.parts.map(([slot, name, price]) => (
          <div className="config-row" key={slot}>
            <span className="mono">{slot.toUpperCase()}</span>
            <span>{name}</span>
            <b>{rupee(price)}</b>
          </div>
        ))}
        <div className="config-total">
          <span><span className="mono muted" style={{ fontSize: 11 }}>ESTIMATED TOTAL</span><br /><small className="muted">GST extra · incl. in quote</small></span>
          <b>{rupee(total)}</b>
        </div>
        <a className="btn btn-primary btn-block" href={waLink(SITE.whatsappSales.num, msg)} target="_blank" rel="noopener">
          <Icon name="whatsapp" size={18} /> Get this build quoted
        </a>
      </div>
    </div>
  );
}
