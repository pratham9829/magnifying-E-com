const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/checkout", "/cart", "/order/", "/api/", "/dealer$", "/wishlist", "/compare", "/login", "/register", "/reset-password", "/forgot-password"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
