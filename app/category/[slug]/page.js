import { notFound } from "next/navigation";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import Listing from "@/components/Listing";
import { getCategories, getAllProducts, toCard } from "@/lib/products";
import JsonLd from "@/components/JsonLd";
import { collectionSchema } from "@/lib/schema";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const c = (await getCategories()).find((x) => x.slug === slug);
  if (!c) return { title: "Category not found" };
  return {
    title: `${c.name} — buy online at dealer rates`,
    description: `${c.name}: ${c.blurb}. Authorized stock, GST invoice and same-day dispatch from Jaipur.`,
    alternates: { canonical: `/category/${slug}` },
    openGraph: { title: `${c.name} | Magnifying ECOM`, url: `/category/${slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const cats = await getCategories();
  const cat = cats.find((c) => c.slug === slug);
  if (!cat) notFound();
  const products = (await getAllProducts()).filter((p) => p.category === slug).map(toCard);
  const sub = cat.subs.includes(sp?.sub) ? sp.sub : "";

  return (
    <>
      <JsonLd data={collectionSchema({ name: cat.name, description: cat.blurb, path: `/category/${slug}`, products })} />
      <PageHead crumbs={[{ label: "Categories", href: "/categories" }, { label: cat.name, href: `/category/${slug}` }, ...(sub ? [{ label: sub }] : [])]} eyebrow={`${cat.count} products`} title={sub ? `${sub}` : cat.name}>
        {cat.blurb}. Prices exclude GST — sign in as a dealer to see your dealer rate.
      </PageHead>
      <section className="section-sm">
        <div className="wrap">
          <div className="chips" style={{ marginBottom: 20 }}>
            <Link href={`/category/${slug}`} className="chip" style={{ padding: "6px 12px", fontSize: 13, ...(sub ? {} : { borderColor: "var(--brand)", color: "var(--brand)" }) }}>All</Link>
            {cat.subs.filter((s) => s === sub || products.some((p) => p.sub === s)).map((s) => (
              <Link key={s} href={`/category/${slug}?sub=${encodeURIComponent(s)}`} className="chip" style={{ padding: "6px 12px", fontSize: 13, background: "#fff", ...(s === sub ? { borderColor: "var(--brand)", color: "var(--brand)" } : {}) }}>{s}</Link>
            ))}
          </div>
          <Listing key={sub} products={products} initialSub={sub && products.some((p) => p.sub === sub) ? sub : ""}
            emptyNote={`We supply ${cat.name.toLowerCase()} on order. Tell us the model or specification you need and the desk will quote stock and pricing.`} />
        </div>
      </section>
    </>
  );
}
