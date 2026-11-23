// Category taxonomy — seeded into the database (admins can edit categories afterwards).
// `legacy` lists old /category/<slug> URLs that redirect here.

export const TAXONOMY = [
  {
    slug: "laptops-computers", name: "Laptops & Computers", icon: "laptop",
    blurb: "Business and student laptops, batteries, adaptors and spares",
    subs: ["Laptops", "Laptop batteries & adaptors", "Laptop RAM & SSD", "Laptop spares", "Laptop bags"],
    legacy: ["laptop"],
  },
  {
    slug: "desktops-workstations", name: "Desktops & Workstations", icon: "monitor",
    blurb: "Branded desktops, all-in-ones, workstations and custom builds",
    subs: ["Desktop PCs", "All-in-One PCs", "Workstations", "Mini PCs", "Custom builds"],
    legacy: ["desktop"],
  },
  {
    slug: "servers-networking", name: "Servers & Networking", icon: "network",
    blurb: "Servers, switches, routers, Wi-Fi, firewalls and racks",
    subs: ["Servers", "PoE switches", "Switches", "Routers", "Wi-Fi access points", "Firewalls", "Network & CCTV cables", "Racks & cabling"],
    legacy: ["networking", "accessories-cctv-and-networking"],
  },
  {
    slug: "printers-scanners", name: "Printers & Scanners", icon: "printer",
    blurb: "Laser and ink tank printers, scanners, toner and cartridges",
    subs: ["Laser printers", "Ink tank printers", "Scanners", "Toner & cartridges"],
    legacy: ["printers-and-scanners"],
  },
  {
    slug: "cctv-surveillance", name: "CCTV & Surveillance", icon: "camera",
    blurb: "IP and HD cameras, DVR/NVR, surveillance drives and biometrics",
    subs: ["IP cameras", "HD cameras", "PTZ & speed dome cameras", "NVR", "DVR", "Surveillance HDD", "Keyboard controllers", "Biometric & access control", "CCTV accessories"],
    legacy: ["security"],
  },
  {
    slug: "air-conditioners", name: "Air Conditioners", icon: "snow",
    blurb: "Split, window and inverter ACs for homes and offices",
    subs: ["Split AC", "Window AC", "Inverter AC", "Cassette AC"],
    legacy: [],
  },
  {
    slug: "led-tvs-displays", name: "LED TVs & Displays", icon: "tv",
    blurb: "Monitors, LED TVs, projectors and interactive panels",
    subs: ["Monitors", "LED TVs", "Projectors", "Interactive panels"],
    legacy: ["display"],
  },
  {
    slug: "computer-components", name: "Computer Components", icon: "cpu",
    blurb: "Processors, motherboards, RAM, power supplies and cooling",
    subs: ["Processors", "Motherboards", "Memory (RAM)", "Power supplies", "CPU coolers", "Graphics cards", "Cabinets"],
    legacy: [],
  },
  {
    slug: "accessories", name: "Accessories", icon: "keyboard",
    blurb: "Keyboards, mice, UPS, cables, converters and audio",
    subs: ["Keyboards & mice", "UPS & power", "Cables & converters", "Headphones & speakers", "Mobility & chargers", "Telecom"],
    legacy: ["peripherals", "cables", "connector-and-converter", "mobility", "telecom"],
  },
  {
    slug: "software-storage", name: "Software & Storage", icon: "disk",
    blurb: "Antivirus, OS licences, pen drives, memory cards, SSDs and HDDs",
    subs: ["Pen drives", "Memory cards", "Portable SSD", "External HDD", "Internal HDD", "Internal SSD", "VMS software", "Antivirus & software"],
    legacy: ["storage", "software"],
  },
];

// Sub-categories replaced by finer ones; removed from the database only when no product uses them.
export const RETIRED_SUBS = ["CCTV cameras", "DVR & NVR"];

export const LEGACY_REDIRECTS = TAXONOMY.flatMap((c) =>
  c.legacy.map((old) => ({ source: `/category/${old}`, destination: `/category/${c.slug}`, permanent: true }))
);

// Map an existing catalogue product (old category/sub) to the new taxonomy.
export function mapCategory(p) {
  const s = p.sub;
  if (p.category === "desktop") {
    if (/fan/i.test(p.name)) return ["computer-components", "CPU coolers"];
    if (s === "CPU & CPU fan") return ["computer-components", "Processors"];
    if (s === "Motherboard") return ["computer-components", "Motherboards"];
    if (s === "RAM") return ["computer-components", "Memory (RAM)"];
    if (s === "Power supply") return ["computer-components", "Power supplies"];
  }
  if (p.category === "laptop") return ["laptops-computers", "Laptop batteries & adaptors"];
  if (p.category === "printers-and-scanners") {
    if (s === "Ink tank printers") return ["printers-scanners", "Ink tank printers"];
    if (s === "Laser printers") return ["printers-scanners", "Laser printers"];
    return ["printers-scanners", "Toner & cartridges"];
  }
  if (p.category === "security") return ["cctv-surveillance", "Biometric & access control"];
  if (p.category === "software") return ["software-storage", "Antivirus & software"];
  if (p.category === "storage") {
    if (s === "Surveillance HDD") return ["cctv-surveillance", "Surveillance HDD"];
    if (s === "Hard disk") return ["software-storage", "Internal HDD"];
    if (s === "SSD") return ["software-storage", "Internal SSD"];
    const map = { "Pen drive": "Pen drives", "Memory card": "Memory cards", "Portable SSD": "Portable SSD", "External HDD": "External HDD" };
    return ["software-storage", map[s] || "Internal SSD"];
  }
  return ["accessories", "Cables & converters"];
}
