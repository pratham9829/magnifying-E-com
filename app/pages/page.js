import Link from "next/link";
import PageHead from "@/components/PageHead";
import { getCategories, getBrands, getAllProducts } from "@/lib/products";

export const metadata = { title: "Sitemap", alternates: { canonical: "/pages" } };

const COLS = [
  ["Shop", [["/", "Home"], ["/categories", "All categories"], ["/brands", "All brands"], ["/search", "All products"], ["/deals", "Deals"], ["/search?sort=new", "New arrivals"], ["/search?sort=best", "Best sellers"], ["/compare", "Compare"], ["/wishlist", "Wishlist"], ["/cart", "Cart"]]],
  ["Account & business", [["/login", "Sign in"], ["/register", "Create account"], ["/account", "My account"], ["/account/orders", "My orders"], ["/dealer-register", "Become a dealer"], ["/dealer", "Dealer dashboard"], ["/quotation", "Request a quote"]]],
  ["Help", [["/support", "Support centre"], ["/track-order", "Track order"], ["/rma", "Warranty & RMA"], ["/faq", "FAQs"], ["/contact", "Contact"], ["/about", "About us"]]],
  ["Policies", [["/shipping-policy", "Shipping & delivery"], ["/returns-policy", "Returns, refunds & warranty"], ["/terms", "Terms & conditions"], ["/privacy", "Privacy policy"]]],
];

export default async function Pages() {
  const [cats, brands, products] = await Promise.all([getCategories(), getBrands(), getAllProducts()]);
  return (
    <>
      <PageHead crumbs={[{ label: "Sitemap" }]} eyebrow="Sitemap" title="Every page on the site" />
      <section className="section">
        <div className="wrap">
          <div className="sitemap">
            {COLS.map(([h, links]) => (
              <div key={h}><h3>{h}</h3><ul>{links.map(([href, l]) => <li key={href + l}><Link href={href}>{l}</Link></li>)}</ul></div>
            ))}
          </div>
          <div className="sitemap" style={{ marginTop: 40 }}>
            <div><h3>Categories</h3><ul>{cats.map((c) => <li key={c.slug}><Link href={`/category/${c.slug}`}>{c.name}</Link></li>)}</ul></div>
            <div style={{ gridColumn: "span 2" }}><h3>Products</h3><ul>{products.map((p) => <li key={p.slug}><Link href={`/product/${p.slug}`}>{p.name}</Link></li>)}</ul></div>
            <div><h3>Brands</h3><ul>{brands.map((b) => <li key={b.slug}><Link href={`/brand/${b.slug}`}>{b.name}</Link></li>)}</ul></div>
          </div>
        </div>
      </section>
    </>
  );
}
