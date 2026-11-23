// Parse an uploaded requirement list (CSV or XLSX) into "qty x description" lines.
import { unzipSync, strFromU8 } from "fflate";

const MAX_BYTES = 2 * 1024 * 1024;

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'");

function parseCSV(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

function parseXLSX(buf) {
  const files = unzipSync(new Uint8Array(buf));
  const shared = files["xl/sharedStrings.xml"] ? strFromU8(files["xl/sharedStrings.xml"]) : "";
  const strings = [...shared.matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => decode([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join("")));
  const sheetName = Object.keys(files).filter((f) => /^xl\/worksheets\/sheet\d+\.xml$/.test(f)).sort()[0];
  if (!sheetName) return [];
  const xml = strFromU8(files[sheetName]);
  const rows = [];
  for (const r of xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
    const cells = [];
    for (const c of r[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const col = c[1].split("").reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
      const v = (c[3] || "").match(/<v>([\s\S]*?)<\/v>/) || (c[3] || "").match(/<t[^>]*>([\s\S]*?)<\/t>/);
      if (!v) continue;
      cells[col] = /t="s"/.test(c[2]) ? strings[+v[1]] : decode(v[1]);
    }
    rows.push(cells.map((x) => x ?? ""));
  }
  return rows;
}

/** Returns { lines: string[], error?: string } */
export async function parseRequirementFile(file) {
  if (!file || typeof file === "string" || !file.size) return { lines: [] };
  if (file.size > MAX_BYTES) return { lines: [], error: "File is larger than 2 MB." };
  const name = (file.name || "").toLowerCase();
  const buf = await file.arrayBuffer();
  let rows;
  try {
    if (name.endsWith(".xlsx")) rows = parseXLSX(buf);
    else if (name.endsWith(".csv") || name.endsWith(".txt")) rows = parseCSV(new TextDecoder().decode(buf));
    else return { lines: [], error: "Upload a .xlsx or .csv file." };
  } catch {
    return { lines: [], error: "Could not read that file. Save it as .xlsx or .csv and try again." };
  }
  const lines = [];
  for (const row of rows) {
    const cells = row.map((c) => String(c).trim()).filter(Boolean);
    if (!cells.length) continue;
    if (cells.every((c) => /^(s\.?\s?no|sr|item|description|product|qty|quantity|model|part|group|brand)\.?$/i.test(c))) continue; // header row
    const qtyIdx = cells.findIndex((c) => /^\d{1,6}(\.\d+)?$/.test(c.replace(/,/g, "")));
    const qty = qtyIdx >= 0 ? cells[qtyIdx].replace(/,/g, "") : "1";
    const desc = cells.filter((_, i) => i !== qtyIdx).join(" · ");
    if (desc) lines.push(`${qty} x ${desc}`);
    if (lines.length >= 500) break;
  }
  return { lines };
}
