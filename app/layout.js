import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import CompareTray from "@/components/CompareTray";
import { StoreProvider } from "@/components/StoreProvider";
import { getCurrentUser } from "@/lib/auth";
import { getCategories } from "@/lib/products";
import { SITE } from "@/data/site";
import JsonLd from "@/components/JsonLd";
import { siteGraph } from "@/lib/schema";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Magnifying ECOM — IT Hardware & Technology Partner, Kota", template: "%s | Magnifying ECOM" },
  description:
    "Authorized IT hardware distributor in Kota, Rajasthan since 2013. Laptops, printers, CCTV, networking, storage and components for businesses, dealers and individual buyers — GST invoice and same-day dispatch.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE.name, locale: "en_IN", url: "/" },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#101b35", width: "device-width", initialScale: 1 };


export default async function RootLayout({ children }) {
  const [user, categories] = await Promise.all([getCurrentUser(), getCategories()]);
  const viewer = user ? { name: user.name, role: user.role, dealerStatus: user.dealerStatus } : null;
  const navCats = categories.map(({ slug, name, icon, subs, count }) => ({ slug, name, icon, subs, count }));

  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
      <body>
        <JsonLd data={siteGraph()} />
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
