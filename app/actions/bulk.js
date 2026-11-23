"use server";

import { getCurrentUser, isApprovedDealer } from "@/lib/auth";
import { getAllProducts, toCard } from "@/lib/products";
import { parseRequirementFile } from "@/lib/bom";

/** Resolve "SKU, qty" lines (typed or uploaded) against the catalogue for dealers' bulk ordering. */
export async function resolveBulk(_prev, formData) {
  const user = await getCurrentUser();
  if (!isApprovedDealer(user)) return { error: "Bulk ordering is available to approved dealers." };
  const file = await parseRequirementFile(formData.get("file"));
  if (file.error) return { error: file.error };
  const typed = String(formData.get("lines") || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const raw = [...typed, ...file.lines].slice(0, 300);
  if (!raw.length) return { error: "Add at least one line, e.g. “SDCZ48-064G, 50”." };

  const all = await getAllProducts();
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const matched = [], unmatched = [];
  for (const line of raw) {
    // Accept "SKU, qty", "SKU qty", "qty x SKU", "qty x description"
    let qty = 1, term = line;
    let m = line.match(/^(\d{1,5})\s*[x×*]\s*(.+)$/i);
    if (m) { qty = +m[1]; term = m[2]; }
    else if ((m = line.match(/^(.+?)[,\t;\s]+(\d{1,5})$/))) { term = m[1]; qty = +m[2]; }
    const t = norm(term);
    const p = all.find((x) => norm(x.sku) === t) || all.find((x) => t.length >= 5 && (norm(x.sku).startsWith(t) || t.includes(norm(x.sku)))) || all.find((x) => t.length >= 6 && norm(x.name).includes(t));
    if (p) matched.push({ product: toCard(p), qty: Math.max(1, Math.min(999, qty)) });
    else unmatched.push(line);
  }
  return { ok: true, matched, unmatched };
}
