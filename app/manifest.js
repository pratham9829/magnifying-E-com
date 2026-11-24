// Web app manifest (/manifest.webmanifest) — home-screen icon and colours on Android / desktop.
export default function manifest() {
  return {
    name: "Magnifying ECOM — IT Hardware",
    short_name: "Magnifying ECOM",
    description: "Authorized IT hardware distributor in Kota, Rajasthan — laptops, printers, CCTV, networking and storage.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#101b35",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // Android crops these to its launcher shape — full-bleed background, logo inside the safe zone
      { src: "/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
