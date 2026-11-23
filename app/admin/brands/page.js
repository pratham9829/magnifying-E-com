import { prisma } from "@/lib/db";
import { saveBrand, deleteBrand } from "@/app/actions/admin";

export const metadata = { title: "Brands" };

export default async function AdminBrands() {
  const [brands, counts] = await Promise.all([
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.product.groupBy({ by: ["brandId"], _count: true }),
  ]);
  const n = Object.fromEntries(counts.map((c) => [c.brandId, c._count]));
  return (
    <>
      <h1>Brands</h1>
      <form action={saveBrand} className="toolbar">
        <input name="name" placeholder="New brand name" required style={{ flex: 1, padding: "8px 12px", border: "1px solid var(--line-2)", borderRadius: 8 }} />
        <button className="btn btn-primary btn-sm">Add brand</button>
      </form>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Name</th><th>Slug</th><th>Products</th><th></th></tr></thead>
          <tbody>
            {brands.map((b) => (
              <tr key={b.id}>
                <td><input form={`b-${b.id}`} name="name" defaultValue={b.name} style={{ padding: 7, border: "1px solid var(--line-2)", borderRadius: 6 }} /></td>
                <td className="mono">{b.slug}</td>
                <td>{n[b.id] || 0}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <form id={`b-${b.id}`} action={saveBrand} style={{ display: "inline" }}><input type="hidden" name="id" value={b.id} /><button className="btn btn-outline btn-sm">Save</button></form>{" "}
                  {!n[b.id] && <form action={deleteBrand} style={{ display: "inline" }}><input type="hidden" name="id" value={b.id} /><button className="btn btn-danger btn-sm">Delete</button></form>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
