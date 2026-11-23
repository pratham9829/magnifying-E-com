import Link from "next/link";
import PageHead from "@/components/PageHead";
import Listing from "@/components/Listing";
import { searchProducts, getAllProducts, toCard } from "@/lib/products";

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const q = (sp?.q || "").toString();
  return { title: q ? `Search: ${q}` : "All products", robots: q ? { index: false } : undefined, alternates: { canonical: "/search" } };
}

const TITLES = { new: "New arrivals", best: "Best sellers", popular: "Most popular" };

export default async function SearchPage({ searchParams }) {
  const sp = await searchParams;
  const q = (sp?.q || "").toString().trim().slice(0, 80);
  const sort = (sp?.sort || "").toString();
  const results = q ? await searchProducts(q) : await getAllProducts();
  const title = q ? `Results for “${q}”` : TITLES[sort] || "All products";

  return (
    <>
      <PageHead crumbs={[{ label: q ? "Search" : title }]} eyebrow={q ? `${results.length} matches` : "Catalogue"} title={title}>
        Search by product name, brand, model number, SKU or category. Tip: press Ctrl + K anywhere.
      </PageHead>
      <section className="section-sm">
        <div className="wrap">
          {results.length ? (
            <Listing key={q + sort} products={results.map(toCard)} initialSort={sort} showCategory />
          ) : (
            <div className="empty">
              <h3>No products match “{q}”</h3>
              <p className="muted">Our counter stocks far more than this catalogue. Send the part and quantity and the desk will quote it.</p>
              <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                <Link href={`/quotation?need=${encodeURIComponent(q)}`} className="btn btn-primary">Request this item</Link>
                <Link href="/categories" className="btn btn-outline">Browse categories</Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
