import { prisma, parseJSON } from "@/lib/db";
import { saveCategory, deleteCategory } from "@/app/actions/admin";

export const metadata = { title: "Categories" };
const inp = { padding: 7, border: "1px solid var(--line-2)", borderRadius: 6, width: "100%" };

export default async function AdminCategories() {
  const [cats, counts] = await Promise.all([
    prisma.category.findMany({ orderBy: { sort: "asc" } }),
    prisma.product.groupBy({ by: ["categoryId"], _count: true }),
  ]);
  const n = Object.fromEntries(counts.map((c) => [c.categoryId, c._count]));
  return (
    <>
      <h1>Categories</h1>
      <p className="muted" style={{ marginTop: -6 }}>Drives the mega menu, category pages and filters. Sub-categories are comma separated. Categories with products can’t be deleted.</p>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Order</th><th>Name</th><th>Slug</th><th>Icon</th><th>Sub-categories</th><th>Products</th><th></th></tr></thead>
          <tbody>
            {cats.map((c) => (
              <tr key={c.id}>
                <td style={{ width: 70 }}><input form={`c-${c.id}`} name="sort" type="number" defaultValue={c.sort} style={inp} /></td>
                <td><input form={`c-${c.id}`} name="name" defaultValue={c.name} style={inp} /><input form={`c-${c.id}`} name="blurb" defaultValue={c.blurb} style={{ ...inp, marginTop: 4, fontSize: 12 }} placeholder="Blurb" /></td>
                <td><input form={`c-${c.id}`} name="slug" defaultValue={c.slug} style={inp} /></td>
                <td style={{ width: 100 }}><input form={`c-${c.id}`} name="icon" defaultValue={c.icon} style={inp} /></td>
                <td><textarea form={`c-${c.id}`} name="subs" defaultValue={parseJSON(c.subs).join(", ")} rows={2} style={inp} /></td>
                <td>{n[c.id] || 0}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <form id={`c-${c.id}`} action={saveCategory} style={{ display: "inline" }}><input type="hidden" name="id" value={c.id} /><button className="btn btn-outline btn-sm">Save</button></form>{" "}
                  {!n[c.id] && <form action={deleteCategory} style={{ display: "inline" }}><input type="hidden" name="id" value={c.id} /><button className="btn btn-danger btn-sm">Delete</button></form>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel" style={{ marginTop: 20 }}>
        <h2 style={{ fontSize: 17 }}>Add category</h2>
        <form action={saveCategory} className="form-row-3" style={{ alignItems: "end" }}>
          <div className="field"><label>Name</label><input name="name" required /></div>
          <div className="field"><label>Icon</label><input name="icon" defaultValue="grid" /></div>
          <div className="field"><label>Sub-categories</label><input name="subs" placeholder="Type A, Type B" /></div>
          <div className="field" style={{ gridColumn: "1 / -1" }}><label>Blurb</label><input name="blurb" /></div>
          <button className="btn btn-primary">Add category</button>
        </form>
      </div>
    </>
  );
}
