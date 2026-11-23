// schema.org builders. Only facts already in the project are used — no invented ratings,
// reviews, coordinates or social profiles.
import { SITE, IMG } from "@/data/site";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const absUrl = (path = "/") => (path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);
export const absImg = (src) => (src ? absUrl(IMG(src, 1080)) : undefined);

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const HOURS = { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "10:00", closes: "20:00" };

/** Site-wide graph: Organization, WebSite (with site search) and the two physical counters. */
export function siteGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: SITE.name,
        legalName: SITE.company,
        url: SITE_URL,
        email: SITE.email,
        telephone: SITE.counterPhone.tel,
        foundingDate: String(SITE.since),
        address: { "@type": "PostalAddress", streetAddress: "22 Godown, Sudarshanpura Industrial Area", addressLocality: "Jaipur", addressRegion: "Rajasthan", postalCode: "302006", addressCountry: "IN" },
        contactPoint: [
          { "@type": "ContactPoint", contactType: "sales", telephone: SITE.callSales.tel, areaServed: "IN", availableLanguage: ["en", "hi"] },
          { "@type": "ContactPoint", contactType: "customer support", telephone: SITE.counterPhone.tel, email: SITE.email, areaServed: "IN", availableLanguage: ["en", "hi"] },
        ],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: SITE.name,
        publisher: { "@id": ORG_ID },
        inLanguage: "en-IN",
        potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` }, "query-input": "required name=search_term_string" },
      },
      {
        "@type": "ComputerStore",
        "@id": `${SITE_URL}/#store-jaipur`,
        name: `${SITE.name} — Jaipur warehouse & counter`,
        parentOrganization: { "@id": ORG_ID },
        url: absUrl("/contact"),
        telephone: SITE.jaipur.tel,
        email: SITE.email,
        address: { "@type": "PostalAddress", streetAddress: "22 Godown, Sudarshanpura Industrial Area", addressLocality: "Jaipur", addressRegion: "Rajasthan", postalCode: "302006", addressCountry: "IN" },
        hasMap: SITE.jaipur.map,
        openingHoursSpecification: HOURS,
        currenciesAccepted: "INR",
        paymentAccepted: "Bank transfer, UPI",
      },
      {
        "@type": "ComputerStore",
        "@id": `${SITE_URL}/#store-kota`,
        name: `${SITE.name} — Kota counter`,
        parentOrganization: { "@id": ORG_ID },
        url: absUrl("/contact"),
        address: { "@type": "PostalAddress", streetAddress: "349, Shopping Center, Near Jain Mandir", addressLocality: "Kota", addressRegion: "Rajasthan", postalCode: "324007", addressCountry: "IN" },
        hasMap: SITE.kota.map,
        openingHoursSpecification: HOURS,
      },
    ],
  };
}

/** Product + Offer. Offers are only emitted when a public price exists (Google requires a price). */
export function productSchema(p) {
  const url = absUrl(`/product/${p.slug}`);
  const brand = p.brand.charAt(0) + p.brand.slice(1).toLowerCase();
  const props = (p.specs || [])
    .flatMap((g) => g.rows || [])
    .filter(([k, v]) => k && v && String(v).length < 120 && !/stock as of|footnote|note$/i.test(k))
    .slice(0, 25)
    .map(([name, value]) => ({ "@type": "PropertyValue", name, value: String(value) }));
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    url,
    name: p.name,
    sku: p.sku,
    mpn: p.sku,
    brand: { "@type": "Brand", name: brand },
    category: [p.categoryName, p.sub].filter(Boolean).join(" > "),
    image: (p.images || []).map(absImg).filter(Boolean),
    description: (p.overview || p.summary || p.name).slice(0, 5000),
    ...(props.length ? { additionalProperty: props } : {}),
  };
  if (typeof p.listPrice === "number" && p.listPrice > 0) {
    schema.offers = {
      "@type": "Offer",
      url,
      priceCurrency: "INR",
      price: p.listPrice,
      priceSpecification: { "@type": "UnitPriceSpecification", price: p.listPrice, priceCurrency: "INR", valueAddedTaxIncluded: false },
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/BackOrder",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": ORG_ID },
    };
  }
  return schema;
}

/** CollectionPage with an ItemList of products (category, brand, deals, search). */
export function collectionSchema({ name, description, path, products }) {
  const url = absUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#page`,
    url,
    name,
    description,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.slice(0, 50).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absUrl(`/product/${p.slug}`), name: p.name })),
    },
  };
}

export function faqSchema(groups) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: groups.flatMap(([, items]) => items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))),
  };
}

export const webPageSchema = (type, name, path, description) => ({
  "@context": "https://schema.org",
  "@type": type,
  url: absUrl(path),
  name,
  description,
  isPartOf: { "@id": WEBSITE_ID },
  about: { "@id": ORG_ID },
});
