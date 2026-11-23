// Admin spec editor format:
//   [Group name]
//   Key: Value
export function parseSpecsText(text) {
  const groups = [];
  let cur = null;
  for (const raw of String(text || "").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const g = line.match(/^\[(.+)\]$/);
    if (g) { cur = { group: g[1].trim(), rows: [] }; groups.push(cur); continue; }
    const i = line.indexOf(":");
    if (i < 1) continue;
    if (!cur) { cur = { group: "Specifications", rows: [] }; groups.push(cur); }
    cur.rows.push([line.slice(0, i).trim(), line.slice(i + 1).trim().replace(/\\n/g, "\n")]);
  }
  return groups.filter((x) => x.rows.length);
}

export const specsToText = (groups = []) =>
  groups.map((g) => `[${g.group || "Specifications"}]\n${g.rows.map(([k, v]) => `${k}: ${String(v).replace(/\n/g, "\\n")}`).join("\n")}`).join("\n\n");

export const featuresToText = (features = []) => features.map((f) => (f.title ? `${f.title} — ${f.text}` : f.text)).join("\n");
