import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import CompareTray from "@/components/CompareTray";
import { StoreProvider } from "@/components/StoreProvider";
import { getCurrentUser } from "@/lib/auth";
import { getCategories } from "@/lib/products";
import { SITE } from "@/data/site";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Magnifying ECOM — IT Hardware & Technology Partner, Jaipur", template: "%s | Magnifying ECOM" },
  description:
    "Authorized IT hardware distributor in Jaipur since 2008. Laptops, printers, CCTV, networking, storage and components for businesses, dealers and individual buyers — GST invoice and same-day dispatch.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE.name, locale: "en_IN", url: "/" },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#101b35", width: "device-width", initialScale: 1 };

const orgSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE.name,
  legalName: SITE.company,
  url: siteUrl,
  email: SITE.email,
  telephone: SITE.counterPhone.tel,
  foundingDate: String(SITE.since),
  address: { "@type": "PostalAddress", streetAddress: "22 Godown, Sudarshanpura Industrial Area", addressLocality: "Jaipur", addressRegion: "Rajasthan", postalCode: "302006", addressCountry: "IN" },
};

export default async function RootLayout({ children }) {
  const [user, categories] = await Promise.all([getCurrentUser(), getCategories()]);
  const viewer = user ? { name: user.name, role: user.role, dealerStatus: user.dealerStatus } : null;
  const navCats = categories.map(({ slug, name, icon, subs, count }) => ({ slug, name, icon, subs, count }));

  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />
        <StoreProvider userId={user?.id || null}>
          <Header viewer={viewer} categories={navCats} />
          <main id="main">{children}</main>
          <Footer categories={navCats} />
          <BottomNav />
          <CompareTray />
        </StoreProvider>
      </body>
    </html>
  );
}
