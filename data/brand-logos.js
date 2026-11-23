// Official brand logos, self-hosted in /public/brands (from each brand's website or its Wikipedia/Wikimedia logo file).
// Brands without an entry fall back to their name as text.
// `mono`: logo is published only in white, so it is darkened to show on light tiles.
const FILES = {
  aarvex: "aarvex.png", acer: "acer.svg", amd: "amd.svg", apc: "apc.svg", asrock: "asrock.svg", asus: "asus.svg",
  brother: "brother.svg", canon: "canon.svg", cisco: "cisco.svg", "cp-plus": "cp-plus.png", dahua: "dahua.svg",
  deepcool: "deepcool.svg", dell: "dell.svg", "d-link": "d-link.svg", epson: "epson.svg", essl: "essl.png",
  foxin: "foxin.png", gigabyte: "gigabyte.svg", hikvision: "hikvision.svg", hp: "hp.svg", intel: "intel.svg",
  kingston: "kingston.png", lapcare: "lapcare.png", lenovo: "lenovo.svg", logitech: "logitech.svg", mantra: "mantra.svg",
  matrix: "matrix.png", mivanta: "mivanta.png", msi: "msi.svg", netgear: "netgear.svg", nvidia: "nvidia.svg",
  prama: "prama.png", "quick-heal": "quick-heal.svg", samsung: "samsung.svg", sandisk: "sandisk.svg",
  seagate: "seagate.svg", secureye: "secureye.png", securus: "securus.webp", sophos: "sophos.svg",
  "tp-link": "tp-link.svg", ubiquiti: "ubiquiti.svg", wd: "wd.svg", zebronics: "zebronics.png",
};
const MONO = new Set(["secureye"]);

export const brandLogo = (slug) => (FILES[slug] ? { src: `/brands/${FILES[slug]}`, mono: MONO.has(slug) } : null);
