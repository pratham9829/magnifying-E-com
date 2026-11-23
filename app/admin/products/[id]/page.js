import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma, parseJSON } from "@/lib/db";
import { specsToText, featuresToText } from "@/lib/specs";
import { deleteProduct } from "@/app/actions/admin";
import ProductForm from "../ProductForm";

export const metadata = { title: "Edit product" };

export default async function EditProduct({ params, searchParams }) {
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";
  const [row, brands, cats] = await Promise.all([
    isNew ? null : prisma.product.findUnique({ where: { id } }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ orderBy: { sort: "asc" } }),
  ]);
  if (!isNew && !row) notFound();
  const product = row ? { ...row, images: parseJSON(row.images) } : null;

  return (
    <>
      <nav className="crumbs"><Link href="/admin/products">Products</Link><span>/</span><span>{isNew ? "New" : row.name}</span></nav>
      <div className="sec-head" style={{ marginBottom: 14 }}>
        <h1 style={{ margin: 0 }}>{isNew ? "Add product" : "Edit product"}</h1>
        {!isNew && (
          <div style={{ display: "flex", gap: 10 }}>
            <Link href={`/product/${row.slug}`} className="btn btn-outline btn-sm" target="_blank">View on store</Link>
            <form action={deleteProduct}><input type="hidden" name="id" value={row.id} /><button className="btn btn-danger btn-sm">Delete</button></form>
          </div>
        )}
      </div>
      {sp?.created && <div className="notice notice-ok" style={{ marginBottom: 14 }}>Product created.</div>}
      <ProductForm
        product={product}
        brands={brands.map((b) => ({ id: b.id, name: b.name }))}
        categories={cats.map((c) => ({ id: c.id, name: c.name, subs: parseJSON(c.subs) }))}
        specsText={product ? specsToText(parseJSON(row.specs)) : "[Specifications]\nBrand: \nModel: \nWarranty: "}
        featuresText={product ? featuresToText(parseJSON(row.features)) : ""}
      />
    </>
  );
}
