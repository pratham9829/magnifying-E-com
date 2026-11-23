/** @type {import('next').NextConfig} */
import { LEGACY_REDIRECTS } from "./data/taxonomy.js";

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Old category URLs from the previous storefront → new taxonomy (keeps links & SEO)
  async redirects() {
    return LEGACY_REDIRECTS;
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      { source: "/products/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, immutable" }] },
    ];
  },
};

export default nextConfig;
