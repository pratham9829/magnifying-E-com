import Link from "next/link";
import Icon from "@/components/Icon";
import { prisma, parseJSON } from "@/lib/db";
import { quickUpdateProduct } from "@/app/actions/admin";
import { IMG } from "@/data/site";

export const metadata = { title: "Products" };

export default async function AdminProducts({ searchParams }) {
  const sp = await searchParams;
  const q = String(sp?.q || "").trim().toLowerCase();
  const cat = String(sp?.cat || "");
  const filter = String(sp?.filter || "");
  const [rows, cats] = await Promise.all([
    prisma.product.findMany({ include: { brand: true, category: true }, orderBy: { updatedAt: "desc" } }),
    prisma.category.findMany({ orderBy: { sort: "asc" } }),
  ]);
  const list = rows.filter((p) =>
    (!q || `${p.name} ${p.sku} ${p.brand.name}`.toLowerCase().includes(q)) &&
    (!cat || p.categoryId === cat) &&
    (filter !== "low" || p.stock <= 5) &&
    (filter !== "inactive" || !p.isActive) &&
    (filter !== "noprice" || p.price == null)
  );

  return (
    <>
      <div className="sec-head" style={{ marginBottom: 14 }}>
        <div><h1 style={{ margin: 0 }}>Products</h1><p className="muted" style={{ margin: "4px 0 0" }}>{list.length} of {rows.length} · edit stock and prices inline, or open a product for full details.</p></div>
        <Link href="/admin/products/new" className="btn btn-primary"><Icon name="plus" size={16} /> Add product</Link>
      </div>
      {sp?.deleted && <div className="notice notice-ok" style={{ marginBottom: 12 }}>Product removed (products with order history are deactivated instead of deleted).</div>}
      <form className="toolbar" method="get">
        <input name="q" defaultValue={q} placeholder="Search name, SKU, brand" style={{ flex: 1, minWidth: 180, padding: "8px 12px", border: "1px solid var(--line-2)", borderRadius: 8 }} />
        <select name="cat" defaultValue={cat}><option value="">All categories</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select name="filter" defaultValue={filter}><option value="">All products</option><option value="low">Low stock (≤ 5)</option><option value="noprice">Price on request</option><option value="inactive">Inactive</option></select>
        <button className="btn btn-dark btn-sm">Filter</button>
      </form>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Product</th><th>Category</th><th>Stock</th><th>Price ₹</th><th>Dealer ₹</th><th></th></tr></thead>
          <tbody>
            {list.map((p) => {
              const img = parseJSON(p.images)[0];
              const formId = `q-${p.id}`;
              return (
                <tr key={p.id} style={p.isActive ? undefined : { opacity: 0.55 }}>
                  <td>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <span style={{ width: 40, height: 40, flexShrink: 0, border: "1px solid var(--line)", borderRadius: 6, padding: 2, background: "#fff" }}>{img && <img src={IMG(img, 96)} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />}</span>
                      <span><Link href={`/admin/products/${p.id}`}>{p.name}</Link><div className="muted mono" style={{ fontSize: 12 }}>{p.brand.name} · {p.sku}{p.isActive ? "" : " · inactive"}</div></span>
                    </div>
                  </td>
                  <td style={{ fontSize: 13 }}>{p.category.name}<div className="muted">{p.sub}</div></td>
                  <td><input form={formId} name="stock" type="number" min="0" defaultValue={p.stock} style={{ width: 80, padding: 6, border: "1px solid var(--line-2)", borderRadius: 6 }} aria-label="Stock" /></td>
                  <td><input form={formId} name="price" type="number" min="0" defaultValue={p.price ?? ""} placeholder="On request" style={{ width: 110, padding: 6, border: "1px solid var(--line-2)", borderRadius: 6 }} aria-label="Price" /></td>
                  <td><input form={formId} name="dealerPrice" type="number" min="0" defaultValue={p.dealerPrice ?? ""} placeholder="—" style={{ width: 100, padding: 6, border: "1px solid var(--line-2)", borderRadius: 6 }} aria-label="Dealer price" /></td>
                  <td>
                    <form id={formId} action={quickUpdateProduct}><input type="hidden" name="id" value={p.id} /><button className="btn btn-outline btn-sm">Save</button></form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
