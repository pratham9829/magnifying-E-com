// Generated from "stock sheet 21.11.2026.xlsx" (sheets: sandisk, seagate, hp printer).
// The sheet has quantities only — price: null renders as "Price on request".
// Set a `price` (dealer rate, excl. GST) on any line to show it on the site.
// `rep: true` = image is the official photo of a sibling model in the same series.

export const STOCK_DATE = "21 Nov 2026";

const I = {
  hp1008: "/products/hp-laser-1008w.webp",
  hp1188: "/products/hp-laser-mfp-1188w.jpg",
  hpM126: "/products/hp-m126nw-plus.webp",
  hp4104: "/products/hp-4104dw.webp",
  hpM208: "/products/hp-m208dw.webp",
  hpM233: "/products/hp-m233sdw.webp",
  hp323s: "/products/hp-323sdnw.webp",
  hp323: "/products/hp-323dnw.webp",
  hp303: "/products/hp-303dw.webp",
  hpM329: "/products/hp-m329dw.webp",
  st525: "/products/hp-st525.webp",
  st580: "/products/hp-st580.webp",
  st585: "/products/hp-st585.webp",
  st675: "/products/hp-st675.webp",
  st720: "/products/hp-st720.webp",
  st750: "/products/hp-st750.webp",
  st790: "/products/hp-st790.webp",
  skyhawk: "/products/sg-skyhawk.jpg",
  barracuda: "/products/sg-barracuda.jpg",
  expDesk: "/products/sg-expansion-desktop.png",
  expPort: "/products/sg-expansion-portable.jpg",
  portable: "/products/sg-portable.png",
  oneTouch: "/products/sg-one-touch.png",
  ultraTouch: "/products/sg-ultra-touch.png",
  hpP1108: "/products/hp-laserjet-p1108-plus.webp",
  hpLjTank2606: "/products/hp-laserjet-tank-2606sdw.webp",
  hpLjTank1005: "/products/hp-laserjet-tank-1005.webp",
  hpM128: "/products/hp-laserjet-m128fn.webp",
  st500: "/products/hp-smart-tank-500.webp",
  it516: "/products/hp-ink-tank-516.webp",
  cruzer: "/products/sd-cruzer-blade.webp",
  flair: "/products/sd-ultra-flair.webp",
  ultra3: "/products/sd-ultra-usb3.webp",
  ixpand: "/products/sd-ixpand-go.webp",
  dualGo: "/products/sd-dual-drive-go.webp",
  portSsd: "/products/sd-portable-ssd.webp",
  extSsd: "/products/sd-extreme-ssd.webp",
  creatorSsd: "/products/sd-creator-ssd.webp",
  extProSsd: "/products/sd-extreme-pro-ssd.webp",
  microsd: "/products/sd-ultra-microsd.png",
};

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const make = (brand, category, sub, defaults) => (name, sku, stock, img = null, extra = {}) => ({
  slug: slug(name),
  name,
  brand,
  category,
  sub,
  sku,
  hsn: defaults.hsn,
  price: null,
  stock,
  img,
  summary: defaults.summary(name),
  warranty: defaults.warranty,
  tags: ["stock"],
  added: -1,
  specs: [["Brand", { SANDISK: "SanDisk", SEAGATE: "Seagate", HP: "HP" }[brand]], ["Model / part no.", sku], ...defaults.specs(name), ["Stock as of", `${stock} units · ${STOCK_DATE}`]],
  ...extra,
});

const cap = (n) => (n.match(/\b(\d+\s?(GB|TB))\b/i) || [])[1] || "";

// ---------------- SanDisk ----------------
const sdPen = make("SANDISK", "storage", "Pen drive", {
  hsn: "85235100",
  warranty: "As per SanDisk India warranty",
  summary: (n) => `${n}. Genuine SanDisk stock with GST invoice.`,
  specs: (n) => [["Capacity", cap(n)], ["Type", "USB flash drive"]],
});
const sdSsd = make("SANDISK", "storage", "Portable SSD", {
  hsn: "84717020",
  warranty: "As per SanDisk India warranty",
  summary: (n) => `${n}. Pocket-size external SSD, genuine SanDisk India stock.`,
  specs: (n) => [["Capacity", cap(n)], ["Type", "Portable SSD (USB-C)"]],
});
const sdCard = make("SANDISK", "storage", "Memory card", {
  hsn: "85235100",
  warranty: "As per SanDisk India warranty",
  summary: (n) => `${n}. Genuine SanDisk card for phones, tablets, dashcams and CCTV.`,
  specs: (n) => [["Capacity", cap(n)], ["Type", "microSD (UHS-I)"]],
});

const SANDISK = [
  sdPen("SanDisk Cruzer Blade 32GB USB Pen Drive", "SDCZ50-032G", 1878, I.cruzer),
  sdPen("SanDisk Cruzer Blade 64GB USB Pen Drive", "SDCZ50-064G", 2154, I.cruzer),
  sdPen("SanDisk Cruzer Blade 128GB USB Pen Drive", "SDCZ50-128G", 750, I.cruzer),
  sdPen("SanDisk Ultra Flair 32GB USB 3.0 Pen Drive", "SDCZ73-032G", 821, I.flair),
  sdPen("SanDisk Ultra Flair 64GB USB 3.0 Pen Drive", "SDCZ73-064G", 23, I.flair),
  sdPen("SanDisk Ultra Flair 128GB USB 3.0 Pen Drive", "SDCZ73-128G", 205, I.flair),
  sdPen("SanDisk Ultra Flair 256GB USB 3.0 Pen Drive", "SDCZ73-256G", 47, I.flair),
  sdPen("SanDisk Ultra 32GB USB 3.0 Pen Drive", "SDCZ48-032G", 2425, I.ultra3),
  sdPen("SanDisk Ultra 64GB USB 3.0 Pen Drive", "SDCZ48-064G", 3295, I.ultra3),
  sdPen("SanDisk Ultra 128GB USB 3.0 Pen Drive", "SDCZ48-128G", 1203, I.ultra3),
  sdPen("SanDisk Ultra 256GB USB 3.0 Pen Drive", "SDCZ48-256G", 125, I.ultra3),
  sdPen("SanDisk iXpand Flash Drive Go 128GB", "SDIX70N-128G", 17, I.ixpand),
  sdPen("SanDisk Ultra Dual Drive Go Type-C 64GB", "SDDDC3-064G", 219, I.dualGo),
  sdPen("SanDisk Ultra Dual Drive Go Type-C 128GB", "SDDDC3-128G", 133, I.dualGo),
  sdPen("SanDisk Ultra Dual Drive Go Type-C 256GB", "SDDDC3-256G", 3, I.dualGo),
  sdSsd("SanDisk Portable SSD 1TB", "SDSSDE30-1T00-G26", 10, I.portSsd),
  sdSsd("SanDisk Portable SSD 2TB", "SDSSDE30-2T00-G26", 2, I.portSsd),
  sdSsd("SanDisk Extreme Portable SSD 1TB", "SDSSDE61-1T00-I25", 16, I.extSsd),
  sdSsd("SanDisk Extreme Portable SSD 2TB", "SDSSDE61-2T00-I25M", 1, I.extSsd),
  sdSsd("SanDisk Creator Extreme Portable SSD 2TB", "SDSSDE62C-2T00-I25", 5, I.creatorSsd),
  sdSsd("SanDisk Extreme PRO Portable SSD 1TB", "SDSSDE81-1T00-G25", 8, I.extProSsd),
  sdSsd("SanDisk Extreme PRO Portable SSD 2TB", "SDSSDE81-2T00-G25", 2, I.extProSsd),
  sdCard("SanDisk Ultra microSD 128GB", "SDSQUAB-128G-GN6MN", 252, I.microsd, { rep: true }),
  sdCard("SanDisk Ultra microSD 256GB", "SDSQUAC-256G-GN6MN", 341, I.microsd, { rep: true }),
  sdCard("SanDisk Ultra microSD 512GB", "SDSQUAC-512G-GN6MN", 43, I.microsd, { rep: true }),
];

// ---------------- Seagate ----------------
const sgSv = make("SEAGATE", "storage", "Surveillance HDD", {
  hsn: "84717020",
  warranty: "As per Seagate India warranty",
  summary: (n) => `${n}. 3.5-inch drive built for 24×7 DVR/NVR recording.`,
  specs: (n) => [["Capacity", cap(n)], ["Form factor", "3.5 inch"], ["Use", "CCTV DVR / NVR"]],
});
const sgInt = make("SEAGATE", "storage", "Hard disk", {
  hsn: "84717020",
  warranty: "As per Seagate India warranty",
  summary: (n) => `${n}. 3.5-inch internal desktop hard disk.`,
  specs: (n) => [["Capacity", cap(n)], ["Form factor", "3.5 inch"], ["Interface", "SATA"]],
});
const sgExt = make("SEAGATE", "storage", "External HDD", {
  hsn: "84717020",
  warranty: "As per Seagate India warranty",
  summary: (n) => `${n}. Plug-and-play USB external storage for backup and transfer.`,
  specs: (n) => [["Capacity", cap(n)], ["Interface", "USB 3.0"]],
});

const SEAGATE = [
  sgSv("Seagate SkyHawk 1TB Surveillance Hard Disk", "ST1000VX005", 126, I.skyhawk),
  sgSv("Seagate SkyHawk 2TB Surveillance Hard Disk", "SKYHAWK-2TB", 474, I.skyhawk),
  sgSv("Seagate SkyHawk 4TB Surveillance Hard Disk", "SKYHAWK-4TB", 278, I.skyhawk),
  sgSv("Seagate SkyHawk 6TB Surveillance Hard Disk", "SKYHAWK-6TB", 215, I.skyhawk),
  sgSv("Seagate SkyHawk 10TB Surveillance Hard Disk", "SKYHAWK-10TB", 20, I.skyhawk),
  sgInt("Seagate 8TB 3.5 Inch Hard Disk", "SG-HDD-8TB", 54),
  sgInt("Seagate BarraCuda 1TB Internal Hard Disk", "BARRACUDA-1TB", 13, I.barracuda),
  sgInt("Seagate BarraCuda 2TB Internal Hard Disk", "BARRACUDA-2TB", 1, I.barracuda),
  sgInt("Seagate BarraCuda 4TB Internal Hard Disk", "BARRACUDA-4TB", 14, I.barracuda),
  sgExt("Seagate Expansion 1TB Portable External HDD", "EXP-1TB", 3, I.expPort),
  sgExt("Seagate Expansion 2TB Portable External HDD", "EXP-2TB", 61, I.expPort),
  sgExt("Seagate Expansion 4TB Portable External HDD", "EXP-4TB", 8, I.expPort),
  sgExt("Seagate Expansion Desktop 4TB External HDD (with power adapter)", "EXP-DESK-4TB", 35, I.expDesk),
  sgExt("Seagate Expansion Desktop 12TB External HDD", "EXP-DESK-12TB", 2, I.expDesk),
  sgExt("Seagate Expansion Desktop 16TB External HDD", "EXP-DESK-16TB", 3, I.expDesk),
  sgExt("Seagate Basic 1TB Portable External HDD", "BASIC-1TB", 21, I.portable, { rep: true }),
  sgExt("Seagate Basic 2TB Portable External HDD", "BASIC-2TB", 1, I.portable, { rep: true }),
  sgExt("Seagate Basic 5TB Portable External HDD", "BASIC-5TB", 13, I.portable, { rep: true }),
  sgExt("Seagate One Touch 1TB Portable External HDD", "ONETOUCH-1TB", 6, I.oneTouch, { rep: true }),
  sgExt("Seagate One Touch 2TB Portable External HDD", "ONETOUCH-2TB", 81, I.oneTouch, { rep: true }),
  sgExt("Seagate One Touch 4TB Portable External HDD", "ONETOUCH-4TB", 12, I.oneTouch, { rep: true }),
  sgExt("Seagate One Touch Hub 4TB External HDD", "ONETOUCH-HUB-4TB", 9, I.oneTouch, { rep: true }),
  sgExt("Seagate One Touch 8TB External HDD", "ONETOUCH-8TB", 19, I.oneTouch, { rep: true }),
  sgExt("Seagate Ultra Touch 2TB Portable External HDD", "ULTRATOUCH-2TB", 11, I.ultraTouch),
];

// ---------------- HP printers ----------------
const hpLaser = make("HP", "printers-and-scanners", "Laser printers", {
  hsn: "84433100",
  warranty: "As per HP India warranty",
  summary: (n) => `${n}. Genuine HP India stock with GST invoice.`,
  specs: () => [["Technology", "Monochrome laser"]],
});
const hpTank = make("HP", "printers-and-scanners", "Ink tank printers", {
  hsn: "84433100",
  warranty: "As per HP India warranty",
  summary: (n) => `${n}. Low cost-per-page colour ink tank printer, genuine HP India stock.`,
  specs: () => [["Technology", "Colour ink tank"]],
});
const withFn = (p, fn) => ({ ...p, specs: [...p.specs, ["Functions", fn]] });

const HP = [
  withFn(hpLaser("HP Laser 1008a Printer", "HP-1008A", 71, I.hp1008, { rep: true }), "Print"),
  withFn(hpLaser("HP Laser 1008w Printer", "714Z9A", 90, I.hp1008, { summary: "Mono laser, print only, up to 21 ppm, Wi-Fi, 150-sheet tray, up to 1,500 pages/month." }), "Print · Wi-Fi"),
  withFn(hpLaser("HP LaserJet Pro P1108 Plus Printer", "HP-P1108-PLUS", 183, I.hpP1108), "Print"),
  withFn(hpLaser("HP LaserJet Pro MFP 4104dw Printer", "2Z632A", 6, I.hp4104, { summary: "Print, copy, scan. Up to 40 ppm A4, 50-sheet ADF with duplex scan, 2.7\" touchscreen, Wi-Fi, Ethernet, USB." }), "Print · Copy · Scan"),
  withFn(hpLaser("HP Laser MFP 1188a Printer", "HP-1188A", 99, I.hp1188, { rep: true }), "Print · Copy · Scan"),
  withFn(hpLaser("HP Laser MFP 1188fnw Printer", "HP-1188FNW", 7, I.hp1188, { rep: true }), "Print · Copy · Scan · Fax"),
  withFn(hpLaser("HP Laser MFP 1188w Printer", "715A3A", 92, I.hp1188), "Print · Copy · Scan · Wi-Fi"),
  withFn(hpLaser("HP LaserJet M208dw Printer", "6GW64A", 2, I.hpM208, { rep: true, summary: "Print only, mono. Up to 29 ppm A4, auto duplex, dual-band Wi-Fi, Ethernet, USB." }), "Print · Duplex · Wi-Fi"),
  withFn(hpLaser("HP LaserJet MFP M233sdw Printer", "6GX06A", 5, I.hpM233, { summary: "Print, copy, scan. Up to 29 ppm A4, 40-sheet ADF, Wi-Fi, Ethernet, USB, 150-sheet tray." }), "Print · Copy · Scan"),
  withFn(hpLaser("HP LaserJet Tank MFP 2606sdw Printer", "HP-2606SDW", 2, I.hpLjTank2606), "Print · Copy · Scan"),
  withFn(hpLaser("HP LaserJet Tank MFP 1005 Printer", "HP-1005", 4, I.hpLjTank1005), "Print · Copy · Scan"),
  withFn(hpLaser("HP LaserJet Pro MFP M128fn Printer", "HP-M128FN", 5, I.hpM128), "Print · Copy · Scan · Fax"),
  withFn(hpLaser("HP LaserJet Pro MFP M126a Printer", "HP-M126A", 11, I.hpM126, { rep: true }), "Print · Copy · Scan"),
  withFn(hpLaser("HP LaserJet Pro MFP M126a Plus Printer", "HP-M126A-PLUS", 287, I.hpM126, { rep: true }), "Print · Copy · Scan"),
  withFn(hpLaser("HP LaserJet Pro MFP M126nw Printer", "HP-M126NW", 1, I.hpM126, { rep: true }), "Print · Copy · Scan · Wi-Fi"),
  withFn(hpLaser("HP LaserJet Pro MFP M126nw Plus Printer", "53X75A", 337, I.hpM126, { summary: "Print, copy, scan. Up to 20 ppm A4, flatbed, Wi-Fi, Ethernet, USB, up to 2,000 pages/month." }), "Print · Copy · Scan · Wi-Fi"),
  withFn(hpLaser("HP LaserJet Pro MFP M126snw Plus Printer", "HP-M126SNW-PLUS", 7, I.hpM126, { rep: true }), "Print · Copy · Scan · Wi-Fi"),
  withFn(hpLaser("HP Laser 303d Printer", "HP-303D", 3, I.hp303, { rep: true }), "Print · Duplex"),
  withFn(hpLaser("HP Laser 303dw Printer", "A58WFA", 28, I.hp303), "Print · Duplex · Wi-Fi"),
  withFn(hpLaser("HP LaserJet Pro MFP M329dw Printer", "W1A24A", 7, I.hpM329, { summary: "Mono MFP — print, copy, scan. For up to 10 users, up to 4,000 pages/month." }), "Print · Copy · Scan"),
  withFn(hpLaser("HP Laser MFP 323d Printer", "HP-323D", 39, I.hp323, { rep: true }), "Print · Copy · Scan"),
  withFn(hpLaser("HP Laser MFP 323sdnw Printer", "A58WKA", 8, I.hp323s, { summary: "Print, copy, scan. Up to 30 ppm A4, 40-sheet ADF, auto duplex, Wi-Fi, Ethernet, USB." }), "Print · Copy · Scan · ADF"),
  withFn(hpTank("HP Ink Tank 516 Printer", "HP-IT516", 2, I.it516), "Print · Copy · Scan"),
  withFn(hpTank("HP Smart Tank 500 All-in-One Printer", "HP-ST500", 7, I.st500), "Print · Copy · Scan"),
  withFn(hpTank("HP Smart Tank 520 All-in-One Printer (Basalt)", "HP-ST520", 4, I.st525, { rep: true }), "Print · Copy · Scan"),
  withFn(hpTank("HP Smart Tank 524 All-in-One Printer", "HP-ST524", 7, I.st525, { rep: true }), "Print · Copy · Scan"),
  withFn(hpTank("HP Smart Tank 525 All-in-One Printer (Dark Surf Blue)", "1F3W3A", 41, I.st525, { summary: "Print, copy, scan over USB. Up to 800 pages/month; ships with up to 4,000 black / 6,000 colour pages of ink." }), "Print · Copy · Scan"),
  withFn(hpTank("HP Smart Tank 580 All-in-One Printer", "1F3Y2A", 13, I.st580, { summary: "Print, copy, scan with Wi-Fi. Up to 800 pages/month; ships with up to 8,000 black / 6,000 colour pages of ink." }), "Print · Copy · Scan · Wi-Fi"),
  withFn(hpTank("HP Smart Tank 581 All-in-One Printer", "HP-ST581", 1, I.st580, { rep: true }), "Print · Copy · Scan · Wi-Fi"),
  withFn(hpTank("HP Smart Tank 585 All-in-One Printer (Dark Surf Blue)", "1F3Y4A", 149, I.st585), "Print · Copy · Scan · Wi-Fi"),
  withFn(hpTank("HP Smart Tank 675 All-in-One Printer", "28C12A", 20, I.st675, { summary: "Print, scan, copy, wireless. Auto duplex, dual-band Wi-Fi." }), "Print · Copy · Scan · Duplex"),
  withFn(hpTank("HP Smart Tank 720 All-in-One Printer", "6UU46A", 2, I.st720, { summary: "Print, scan, copy, wireless. Auto duplex, dual-band Wi-Fi." }), "Print · Copy · Scan · Duplex"),
  withFn(hpTank("HP Smart Tank 750 All-in-One Printer", "6UU47A", 6, I.st750, { summary: "Print, scan, copy with 35-sheet ADF. Auto duplex, dual-band Wi-Fi and Ethernet." }), "Print · Copy · Scan · ADF"),
  withFn(hpTank("HP Smart Tank 790 All-in-One Printer", "4WF66A", 7, I.st790, { summary: "Print, copy, scan, fax with 35-sheet ADF. Auto duplex, 3\" touchscreen, Ethernet." }), "Print · Copy · Scan · Fax"),
];

export const STOCK_PRODUCTS = [...SANDISK, ...SEAGATE, ...HP];
