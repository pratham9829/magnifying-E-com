import { notFound } from "next/navigation";
import PageHead from "@/components/PageHead";
import Listing from "@/components/Listing";
import { getBrands, getAllProducts, toCard } from "@/lib/products";
import JsonLd from "@/components/JsonLd";
import { collectionSchema } from "@/lib/schema";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const b = (await getBrands()).find((x) => x.slug === slug);
  return b
    ? { title: `${b.name} products — authorized dealer`, description: `Buy genuine ${b.name} products with GST invoice and same-day dispatch from Jaipur.`, alternates: { canonical: `/brand/${slug}` } }
    : { title: "Brand not found" };
}

export default async function BrandPage({ params }) {
  const { slug } = await params;
  const brand = (await getBrands()).find((b) => b.slug === slug);
  if (!brand) notFound();
  const products = (await getAllProducts()).filter((p) => p.brandSlug === slug).map(toCard);
  return (
    <>
      <JsonLd data={collectionSchema({ name: `${brand.name} products`, description: `Genuine ${brand.name} products with GST invoice.`, path: `/brand/${slug}`, products })} />
      <PageHead crumbs={[{ label: "Brands", href: "/brands" }, { label: brand.name }]} eyebrow="Authorized stock" title={`${brand.name} products`}>
        Genuine {brand.name} inventory with GST invoice, serial verification and in-house RMA support.
      </PageHead>
      <section className="section-sm">
        <div className="wrap">
          <Listing products={products} showCategory emptyNote={`${brand.name} products are supplied on order. Ask the desk for the current range and pricing.`} />
        </div>
      </section>
    </>
  );
}
