import Link from "next/link";
import PageHead from "@/components/PageHead";
import { ProductGrid } from "@/components/ProductCard";
import { getAllProducts, toCard } from "@/lib/products";
import JsonLd from "@/components/JsonLd";
import { collectionSchema } from "@/lib/schema";

export const metadata = { title: "Deals & business offers", description: "This week's price drops on IT hardware — valid till Saturday 8 PM or while stock lasts.", alternates: { canonical: "/deals" } };

export default async function Deals() {
  const deals = (await getAllProducts()).filter((p) => p.wasPrice > p.price);
  return (
    <>
      <JsonLd data={collectionSchema({ name: "Exclusive business deals", description: "This week's price drops on IT hardware.", path: "/deals", products: deals })} />
      <PageHead crumbs={[{ label: "Deals" }]} eyebrow="Latest offers" title="Exclusive business deals">
        Updated every Monday, valid till Saturday 8 PM or while stock lasts. Prices exclude GST.
      </PageHead>
      <section className="section deal-band">
        <div className="wrap">
          {deals.length ? <ProductGrid products={deals.map(toCard)} cols={4} /> : (
            <div className="empty"><h3>No live deals right now</h3><p className="muted">New offers go live every Monday.</p><Link href="/search?sort=new" className="btn btn-primary">See new arrivals</Link></div>
          )}
        </div>
      </section>
    </>
  );
}
